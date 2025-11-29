const AboutPage = () => {
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold text-gray-900 mb-6">About Maeve AI</h1>
      
      <div className="card mb-8">
        <h2 className="text-2xl font-semibold mb-4">Our Mission</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          Maeve AI is dedicated to revolutionizing legal education through the power of 
          artificial intelligence and the timeless Socratic method. We believe that true 
          understanding comes not from passive reading, but from active engagement and 
          critical questioning.
        </p>
        <p className="text-gray-700 leading-relaxed">
          Our platform guides students through complex legal concepts using carefully crafted 
          questions that encourage deeper thinking and help develop analytical skills essential 
          for legal practice.
        </p>
      </div>

      <div className="card mb-8">
        <h2 className="text-2xl font-semibold mb-4">The Socratic Method</h2>
        <p className="text-gray-700 leading-relaxed mb-4">
          The Socratic method, pioneered by the ancient Greek philosopher Socrates, is a form 
          of cooperative argumentative dialogue that stimulates critical thinking. By asking 
          and answering questions, we stimulate critical thinking and illuminate ideas.
        </p>
        <p className="text-gray-700 leading-relaxed">
          This method has been the cornerstone of legal education for decades, and Maeve AI 
          brings it into the digital age with AI-powered personalization and adaptive learning.
        </p>
      </div>

      <div className="card">
        <h2 className="text-2xl font-semibold mb-4">Why Choose Maeve AI?</h2>
        <ul className="space-y-3">
          <li className="flex items-start">
            <span className="text-primary-600 mr-2">•</span>
            <span className="text-gray-700">Personalized learning paths adapted to your needs</span>
          </li>
          <li className="flex items-start">
            <span className="text-primary-600 mr-2">•</span>
            <span className="text-gray-700">Interactive dialogue that promotes active learning</span>
          </li>
          <li className="flex items-start">
            <span className="text-primary-600 mr-2">•</span>
            <span className="text-gray-700">Comprehensive coverage of legal topics</span>
          </li>
          <li className="flex items-start">
            <span className="text-primary-600 mr-2">•</span>
            <span className="text-gray-700">Progress tracking and performance analytics</span>
          </li>
          <li className="flex items-start">
            <span className="text-primary-600 mr-2">•</span>
            <span className="text-gray-700">Available 24/7 for flexible learning</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default AboutPage;
