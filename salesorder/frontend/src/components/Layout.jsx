import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

const Layout = ({ children }) => {
    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/" className="text-xl font-bold text-blue-600 flex items-center gap-2">
                            <Home size={24} />
                            Sales Order App
                        </Link>
                    </div>
                    <div className="text-sm text-gray-500">
                        Current Time: 2026-02-14
                    </div>
                </div>
            </header>
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>
        </div>
    );
};

export default Layout;
