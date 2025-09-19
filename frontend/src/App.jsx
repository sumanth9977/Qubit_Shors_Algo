import React, { useState, useEffect } from 'react';
import {
  MajoranaQuantumSimulation
} from './components';
import QuantumClassicalComparisonOneQubit from './components/QuantumClassicalComparisonOneQubit';
import ShorsAlgorithmSimulation from './components/ShorsAlgorithmSimulation';
//import AdvShorsAlgorithmSimulation from'./components/AdvShorsAlgorithmSimulation';
//import ThreeByThreeKEMDemo from './components/ThreeByThreeKEMDemo';
//import TransmonQuantumSimulation from './components/TransmonQuantumSimulation';
import BB84QKDSimulation from './components/BB84QKDSimulation';
//import E91QKDSimulation from './components/E91QKDSimulation';
import './App.css';

const TabButton = ({ selected, onClick, children }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
      selected
        ? 'bg-blue-600 text-white shadow-md'
        : 'text-gray-600 hover:bg-gray-100'
    }`}
  >
    {children}
  </button>
);

const App = () => {
  const [activeTab, setActiveTab] = useState('classical-quantum');

  const tabs = {
    'classical-quantum': {
      name: 'Classical vs Quantum',
      component: <QuantumClassicalComparisonOneQubit />
    },
    //'majorana': {
      //name: 'Majorana Simulation',
      //component: <MajoranaQuantumSimulation />
    //},
    'shors-algorithm': {
      name: 'Shor\'s Algorithm',
      component: <ShorsAlgorithmSimulation />
    },
    //'3x3-ml-kem': {
      //name: '3 x 3 ML-KEM(PQC)',
      //component: <ThreeByThreeKEMDemo />
    //},
    //'advanced-shors': {
    //  name: 'Advanced Shor\'s Algorithm',
    //  component: <AdvShorsAlgorithmSimulation />
    //},
    'bb84-qkd': {
      name: 'BB84 Protocol',
      component: <BB84QKDSimulation />
    }
    //,'e91-qkd': {
    //  name: 'E91 Protocol',
     // component: <E91QKDSimulation />
    //}
  };

  // Safety check: if activeTab doesn't exist in tabs, reset to first available tab
  useEffect(() => {
    if (!tabs[activeTab]) {
      const firstTabKey = Object.keys(tabs)[0];
      setActiveTab(firstTabKey);
    }
  }, [activeTab, tabs]);

  // Additional safety check for rendering
  const currentTab = tabs[activeTab];
  if (!currentTab) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Loading...</h1>
          <p className="text-gray-600">Initializing quantum simulator...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Quantum Computing Simulator
          </h1>
          <p className="text-gray-600">
            Explore quantum computing concepts through interactive simulations
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <div className="flex space-x-4 p-4 overflow-x-auto">
              {Object.entries(tabs).map(([key, tab]) => (
                <TabButton
                  key={key}
                  selected={activeTab === key}
                  onClick={() => setActiveTab(key)}
                >
                  {tab.name}
                </TabButton>
              ))}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          {currentTab.component}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>
            This is an educational simulation designed to demonstrate quantum computing concepts.
            Real quantum systems may behave differently due to decoherence and other physical limitations.
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;