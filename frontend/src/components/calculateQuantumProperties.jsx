/**
 * Calculate detailed quantum state properties
 * @param {Object} state - Quantum state with alpha and beta complex components
 * @returns {Object} - Detailed state properties including phase, magnitude, and amplitude
 */
const calculateQuantumProperties = (state) => {
    if (!state || !state.alpha || !state.beta) {
      return {
        prob0: 1,
        prob1: 0,
        phaseAlpha: 0,
        phaseBeta: 0,
        magAlpha: 1,
        magBeta: 0,
        relativePhase: 0
      };
    }
    
    // Extract alpha and beta
    const alpha = state.alpha;
    const beta = state.beta;
    
    // Calculate magnitudes (amplitudes)
    const magAlpha = Math.sqrt(Math.pow(alpha.real, 2) + Math.pow(alpha.imag, 2));
    const magBeta = Math.sqrt(Math.pow(beta.real, 2) + Math.pow(beta.imag, 2));
    
    // Calculate probabilities
    const prob0 = magAlpha * magAlpha;
    const prob1 = magBeta * magBeta;
    
    // Calculate phases in degrees
    // Use atan2 for correct quadrant handling
    const phaseAlpha = Math.atan2(alpha.imag, alpha.real) * (180 / Math.PI);
    const phaseBeta = Math.atan2(beta.imag, beta.real) * (180 / Math.PI);
    
    // Calculate relative phase
    let relativePhase = phaseBeta - phaseAlpha;
    
    // Normalize to range [-180, 180]
    if (relativePhase > 180) relativePhase -= 360;
    if (relativePhase < -180) relativePhase += 360;
    
    return {
      prob0,
      prob1,
      phaseAlpha,
      phaseBeta,
      magAlpha,
      magBeta,
      relativePhase
    };
  };
  
  export default calculateQuantumProperties;