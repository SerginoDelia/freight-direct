import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6">
            <span className="text-primary-600">Brokerless</span> Freight Marketplace
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Connect shippers and carriers directly. No middleman, no fees. Just honest freight hauling.
          </p>
          <div className="flex justify-center space-x-4">
            <Link to="/register" className="btn-primary px-8 py-3 text-lg">
              Get Started
            </Link>
            <Link to="/login" className="btn-outline px-8 py-3 text-lg">
              Sign In
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-24 grid md:grid-cols-3 gap-12">
          {/* Feature 1 */}
          <div className="text-center">
            <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">💰</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Save Money
            </h3>
            <p className="text-gray-600">
              No broker fees. Negotiate directly and keep more of your money.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="text-center">
            <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🤝</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Direct Communication
            </h3>
            <p className="text-gray-600">
              Talk directly with the other party. Build relationships, not transactions.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="text-center">
            <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">⚡</span>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Fast & Simple
            </h3>
            <p className="text-gray-600">
              Post loads or find freight in minutes. No complicated processes.
            </p>
          </div>
        </div>

        {/* How It Works */}
        <div className="mt-24">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How It Works
          </h2>

          <div className="grid md:grid-cols-2 gap-12">
            {/* For Shippers */}
            <div className="card">
              <div className="text-3xl mb-4">📦</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                For Shippers
              </h3>
              <ol className="space-y-3 text-gray-600">
                <li className="flex items-start">
                  <span className="font-bold text-primary-600 mr-2">1.</span>
                  Post your load with pickup and delivery details
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-primary-600 mr-2">2.</span>
                  Review offers from qualified carriers
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-primary-600 mr-2">3.</span>
                  Negotiate rates directly
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-primary-600 mr-2">4.</span>
                  Accept the best offer and track your shipment
                </li>
              </ol>
            </div>

            {/* For Carriers */}
            <div className="card">
              <div className="text-3xl mb-4">🚚</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                For Carriers
              </h3>
              <ol className="space-y-3 text-gray-600">
                <li className="flex items-start">
                  <span className="font-bold text-primary-600 mr-2">1.</span>
                  Browse available loads in your area
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-primary-600 mr-2">2.</span>
                  Submit your rate offer
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-primary-600 mr-2">3.</span>
                  Negotiate directly with shippers
                </li>
                <li className="flex items-start">
                  <span className="font-bold text-primary-600 mr-2">4.</span>
                  Get awarded and haul the freight
                </li>
              </ol>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-24 text-center bg-primary-600 rounded-2xl p-12">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to revolutionize freight?
          </h2>
          <p className="text-primary-100 text-lg mb-8">
            Join thousands of shippers and carriers cutting out the middleman.
          </p>
          <Link to="/register" className="bg-white text-primary-600 hover:bg-primary-50 font-medium py-3 px-8 rounded-lg transition-colors duration-200 inline-block">
            Create Free Account
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-gray-500 text-sm">
            © 2024 FreightDirect. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

