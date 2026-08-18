import React from 'react';
import { Link } from 'react-router-dom';
import Card, { CardContent } from '../components/Card';
import Button from '../components/Button';

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 px-4 py-12">
      <Card className="max-w-lg w-full">
        <CardContent className="text-center py-16">
          <p className="text-7xl font-bold text-blue-600">404</p>
          <h1 className="text-3xl font-semibold text-gray-900 mt-4">Page not found</h1>
          <p className="text-gray-600 mt-2">The page you are looking for does not exist or has been moved.</p>
          <div className="mt-8">
            <Link to="/dashboard">
              <Button>Go back home</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NotFound;