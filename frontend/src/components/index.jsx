// components/index.jsx
// This file centralizes component exports for easier imports throughout the app

// Export the MajoranaQuantumSimulation
//export { default as MajoranaQuantumSimulation } from './MajoranaQuantumSimulation.jsx';

// Export both versions of the QuantumClassicalComparison
export { default as QuantumClassicalComparison } from './QuantumClassicalComparison.jsx';
export { default as QuantumClassicalComparisonOneQubit } from './QuantumClassicalComparisonOneQubit.jsx';
// Removed export for EnhancedQuantumClassicalComparisonTwoQubit since the file was deleted

// Export the new ShorsAlgorithmSimulation (replaces QuantumVisualization)
export { default as ShorsAlgorithmSimulation } from './ShorsAlgorithmSimulation.jsx';

// Core quantum computing classes
export { QuantumState } from './QuantumCore.jsx';
export { QuantumAlgorithms } from './QuantumAlgorithms.jsx';