import React from 'react';

interface FormattedMessageProps {
  content: string;
  role: 'user' | 'ai';
}

/**
 * Renders formatted message content with support for:
 * - Markdown-style tables
 * - Bold text
 * - Lists
 * - Code blocks
 * - Headings
 */
const FormattedMessage = ({ content, role }: FormattedMessageProps) => {
  const isUser = role === 'user';
  const textColor = isUser ? 'text-black' : 'text-gray-700';
  const headingColor = isUser ? 'text-black' : 'text-gray-900';
  const renderContent = () => {
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Check for table (markdown style with | separators)
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        const tableLines: string[] = [];
        let j = i;
        
        // Collect all table lines
        while (j < lines.length && lines[j].trim().startsWith('|')) {
          tableLines.push(lines[j]);
          j++;
        }

        if (tableLines.length >= 2) {
          elements.push(renderTable(tableLines, elements.length));
          i = j;
          continue;
        }
      }

      // Check for headings
      if (line.startsWith('###')) {
        elements.push(
          <h3 key={i} className={`text-lg font-bold ${headingColor} mt-4 mb-2`}>
            {line.replace(/^###\s*/, '')}
          </h3>
        );
      } else if (line.startsWith('##')) {
        elements.push(
          <h2 key={i} className={`text-xl font-bold ${headingColor} mt-4 mb-2`}>
            {line.replace(/^##\s*/, '')}
          </h2>
        );
      } else if (line.startsWith('#')) {
        elements.push(
          <h1 key={i} className={`text-2xl font-bold ${headingColor} mt-4 mb-2`}>
            {line.replace(/^#\s*/, '')}
          </h1>
        );
      }
      // Check for bullet lists
      else if (line.trim().match(/^[-*]\s/)) {
        const listItems: string[] = [];
        let j = i;
        
        while (j < lines.length && lines[j].trim().match(/^[-*]\s/)) {
          listItems.push(lines[j].trim().replace(/^[-*]\s/, ''));
          j++;
        }

        elements.push(
          <ul key={i} className="list-disc list-inside space-y-1 my-2 ml-4">
            {listItems.map((item, idx) => (
              <li key={idx} className={textColor}>
                {renderInlineFormatting(item)}
              </li>
            ))}
          </ul>
        );
        
        i = j;
        continue;
      }
      // Check for numbered lists
      else if (line.trim().match(/^\d+\.\s/)) {
        const listItems: string[] = [];
        let j = i;
        
        while (j < lines.length && lines[j].trim().match(/^\d+\.\s/)) {
          listItems.push(lines[j].trim().replace(/^\d+\.\s/, ''));
          j++;
        }

        elements.push(
          <ol key={i} className="list-decimal list-inside space-y-1 my-2 ml-4">
            {listItems.map((item, idx) => (
              <li key={idx} className={textColor}>
                {renderInlineFormatting(item)}
              </li>
            ))}
          </ol>
        );
        
        i = j;
        continue;
      }
      // Regular paragraph
      else if (line.trim()) {
        elements.push(
          <p key={i} className={`${textColor} mb-2 leading-relaxed`}>
            {renderInlineFormatting(line)}
          </p>
        );
      }
      // Empty line for spacing
      else {
        elements.push(<div key={i} className="h-2" />);
      }

      i++;
    }

    return elements;
  };

  const renderTable = (tableLines: string[], key: number) => {
    // Parse table
    const rows = tableLines.map(line => 
      line.split('|')
        .slice(1, -1) // Remove first and last empty elements
        .map(cell => cell.trim())
    );

    // Skip separator line (usually second line with dashes)
    const headerRow = rows[0];
    const dataRows = rows.slice(2); // Skip header and separator

    return (
      <div key={key} className="my-4 overflow-x-auto">
        <table className="min-w-full border-collapse border border-gray-300 rounded-lg overflow-hidden shadow-sm">
          <thead className="bg-gradient-to-r from-blue-50 to-purple-50">
            <tr>
              {headerRow.map((header, idx) => (
                <th
                  key={idx}
                  className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900 text-sm"
                >
                  {renderInlineFormatting(header)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dataRows.map((row, rowIdx) => (
              <tr key={rowIdx} className={rowIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                {row.map((cell, cellIdx) => (
                  <td
                    key={cellIdx}
                    className="border border-gray-300 px-4 py-3 text-sm text-gray-800"
                  >
                    {renderInlineFormatting(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderInlineFormatting = (text: string) => {
    // Handle bold text **text** or __text__
    const boldRegex = /(\*\*|__)(.*?)\1/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = boldRegex.exec(text)) !== null) {
      // Add text before match
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }
      // Add bold text
      parts.push(<strong key={match.index} className="font-bold">{match[2]}</strong>);
      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  return <div className="formatted-message">{renderContent()}</div>;
};

export default FormattedMessage;
