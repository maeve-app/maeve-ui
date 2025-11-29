import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, LogOut } from 'lucide-react';
import * as ChevronLeft from "../assets/chevron-left.svg"
import { User as FirebaseUser } from 'firebase/auth';
import firebaseAuthService from '../services/firebaseAuthService';

const Navbar = () => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = firebaseAuthService.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await firebaseAuthService.signOut();
      navigate('/');
    } catch (error: any) {
      console.error('Logout failed:', error);
      alert(`Logout failed: ${error.message}`);
    }
  };

  return (
    <nav className="bg-white border-b border-gray-200 fixed w-full z-10">
      <div className="container mx-auto px-6">
        <div className="flex justify-between items-center h-20">
          <Link to="/" className="flex items-center group">
            <div className="flex items-center justify-center group-hover:-translate-x-1 transition-transform">
              {/* <ChevronLeft className="w-8 h-8 text-gray-900" strokeWidth={3} /> */}
            <img src={ChevronLeft.default} alt="Chevron Left" className="font-bold h-6 text-gray-900" />
            </div>
            <span className="text-xl font-bold text-gray-900 font-ui tracking-tight">Maeve AI</span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/about" 
              className="text-gray-500 hover:text-gray-900 transition-colors font-medium"
            >
              About
            </Link>
            <Link 
              to="/method" 
              className="text-gray-500 hover:text-gray-900 transition-colors font-medium"
            >
              Method
            </Link>
            <Link 
              to="/benefits" 
              className="text-gray-500 hover:text-gray-900 transition-colors font-medium"
            >
              Benefits
            </Link>
            
            {/* Show Profile and Logout when logged in */}
            {user && (
              <>
                <Link 
                  to="/profile" 
                  className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors font-medium"
                >
                  <User size={18} />
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors font-medium"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button className="md:hidden text-gray-900">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
