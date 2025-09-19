import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

const Bloch3D = ({ state, previousState }) => {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const vectorRef = useRef(null);
  const frameRef = useRef(null);
  const [blochCoords, setBlochCoords] = useState({ x: 0, y: 0, z: 1 });
  
  // Memoize the safe state to prevent unnecessary recalculations
  const safeState = useMemo(() => {
    return state || { alpha: { real: 1, imag: 0 }, beta: { real: 0, imag: 0 } };
  }, [state]);
  
  // Memoize the coordinate calculation function
  const calculateBlochCoordinates = useCallback((inputState) => {
    try {
      if (!inputState) return { x: 0, y: 0, z: 1 }; // Default to |0⟩ state
      
      // Handle complex number conversion
      const alpha = typeof inputState.alpha === 'number' 
        ? { real: inputState.alpha, imag: 0 } 
        : inputState.alpha || { real: 1, imag: 0 };
      
      const beta = inputState.beta || { real: 0, imag: 0 };
      
      // Check for NaN values and provide safe defaults
      if (isNaN(alpha.real)) alpha.real = 1;
      if (isNaN(alpha.imag)) alpha.imag = 0;
      if (isNaN(beta.real)) beta.real = 0;
      if (isNaN(beta.imag)) beta.imag = 0;
      
      // Calculate probabilities
      const prob0 = Math.pow(alpha.real, 2) + Math.pow(alpha.imag, 2);
      const prob1 = Math.pow(beta.real, 2) + Math.pow(beta.imag, 2);
      
      // Normalize
      const totalProb = prob0 + prob1;
      if (totalProb === 0) return { x: 0, y: 0, z: 1 }; // Default to |0⟩
      
      const normalizedProb0 = prob0 / totalProb;
      
      // Calculate theta (polar angle from z-axis)
      const theta = 2 * Math.acos(Math.sqrt(normalizedProb0));
      
      // Calculate phi (azimuthal angle in xy-plane)
      let phi = 0;
      if (Math.abs(beta.real) > 1e-10 || Math.abs(beta.imag) > 1e-10) {
        phi = Math.atan2(beta.imag, beta.real);
      }
      
      // Calculate phases for alpha and beta
      const phaseAlpha = Math.atan2(alpha.imag, alpha.real) * (180 / Math.PI);
      const phaseBeta = Math.atan2(beta.imag, beta.real) * (180 / Math.PI);
      
      // Calculate relative phase (beta - alpha)
      let relativePhase = phaseBeta - phaseAlpha;
      // Normalize to range [-180, 180]
      if (relativePhase > 180) relativePhase -= 360;
      if (relativePhase < -180) relativePhase += 360;
      
      // Calculate amplitudes (magnitudes)
      const magAlpha = Math.sqrt(prob0);
      const magBeta = Math.sqrt(prob1);
      
      // Convert spherical to Cartesian coordinates
      return {
        x: Math.sin(theta) * Math.cos(phi),
        y: Math.sin(theta) * Math.sin(phi),
        z: Math.cos(theta),
        phaseAlpha,
        phaseBeta,
        magAlpha,
        magBeta,
        relativePhase,
        phi: phi * (180 / Math.PI),
        theta: theta * (180 / Math.PI)
      };
    } catch (error) {
      console.error("Error calculating Bloch coordinates:", error);
      return { x: 0, y: 0, z: 1 }; // Default to |0⟩ state on error
    }
  }, []);

  // Initialize the 3D scene - only once
  useEffect(() => {
    let isMounted = true;
    
    if (!containerRef.current) return;
    
    console.log("Initializing Bloch sphere");
    
    // Create scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0xf8f8f8);

    // Get container dimensions
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    
    // Create camera
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    cameraRef.current = camera;
    camera.position.set(1.5, 1.5, 2);
    camera.lookAt(0, 0, 0);
    
    // Create renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    rendererRef.current = renderer;
    renderer.setSize(width, height);
    
    // Safely add renderer to DOM
    while (containerRef.current.firstChild) {
      containerRef.current.removeChild(containerRef.current.firstChild);
    }
    
    if (isMounted && containerRef.current) {
      containerRef.current.appendChild(renderer.domElement);
    }
    
    // Add orbit controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.enableDamping = true;
    controls.dampingFactor = 0.25;
    controls.enableZoom = true;
    controls.update();

    // Add lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);

    // Create Bloch sphere
    const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);
    const sphereMaterial = new THREE.MeshBasicMaterial({ 
      color: 0xeeeeee,
      transparent: true,
      opacity: 0.3,
      wireframe: true
    });
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    scene.add(sphere);

    // Create axes
    const axisLength = 1.2;
    
    // X axis (red)
    const xAxisGeometry = new THREE.BufferGeometry();
    xAxisGeometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, axisLength, 0, 0], 3));
    const xAxisMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 });
    const xAxis = new THREE.Line(xAxisGeometry, xAxisMaterial);
    scene.add(xAxis);
    
    // Y axis (green)
    const yAxisGeometry = new THREE.BufferGeometry();
    yAxisGeometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, axisLength, 0], 3));
    const yAxisMaterial = new THREE.LineBasicMaterial({ color: 0x00ff00 });
    const yAxis = new THREE.Line(yAxisGeometry, yAxisMaterial);
    scene.add(yAxis);
    
    // Z axis (blue)
    const zAxisGeometry = new THREE.BufferGeometry();
    zAxisGeometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, axisLength], 3));
    const zAxisMaterial = new THREE.LineBasicMaterial({ color: 0x0000ff });
    const zAxis = new THREE.Line(zAxisGeometry, zAxisMaterial);
    scene.add(zAxis);

    const createTextSprite = (text, position, color) => {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 32;
      const ctx = canvas.getContext('2d');
      ctx.font = 'bold 24px Arial';
      ctx.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, canvas.width / 2, canvas.height / 2);
      
      const texture = new THREE.CanvasTexture(canvas);
      const material = new THREE.SpriteMaterial({ map: texture });
      const sprite = new THREE.Sprite(material);
      sprite.position.copy(position);
      sprite.scale.set(0.4, 0.2, 1);
      
      return sprite;
    };

    // Add axis labels
    scene.add(createTextSprite('X', new THREE.Vector3(1.4, 0, 0), 0xff0000));
    scene.add(createTextSprite('Y', new THREE.Vector3(0, 1.4, 0), 0x00ff00));
    scene.add(createTextSprite('Z', new THREE.Vector3(0, 0, 1.4), 0x0000ff));
    scene.add(createTextSprite('|0⟩', new THREE.Vector3(0, 0, 1.3), 0x0000ff));
    scene.add(createTextSprite('|1⟩', new THREE.Vector3(0, 0, -1.3), 0x0000ff));

    // Calculate initial coordinates 
    const coords = calculateBlochCoordinates(safeState);
    setBlochCoords(coords);
    
    // Create state vector arrow
    const arrowHelper = new THREE.ArrowHelper(
      new THREE.Vector3(coords.x, coords.y, coords.z).normalize(),
      new THREE.Vector3(0, 0, 0),
      1,
      0xff2200,
      0.15,
      0.1
    );
    vectorRef.current = arrowHelper;
    scene.add(arrowHelper);

    // Create reference circles
    const createCircle = (radius, axis, color) => {
      const segments = 64;
      const points = [];
      
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        
        if (axis === 'xy') {
          points.push(radius * Math.cos(theta), radius * Math.sin(theta), 0);
        } else if (axis === 'xz') {
          points.push(radius * Math.cos(theta), 0, radius * Math.sin(theta));
        } else if (axis === 'yz') {
          points.push(0, radius * Math.cos(theta), radius * Math.sin(theta));
        }
      }
      
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
      
      const material = new THREE.LineBasicMaterial({ 
        color: color,
        transparent: true,
        opacity: 0.2
      });
      
      return new THREE.Line(geometry, material);
    };

    // Add reference circles
    scene.add(createCircle(1, 'xy', 0x888888));
    scene.add(createCircle(1, 'xz', 0x888888));
    scene.add(createCircle(1, 'yz', 0x888888));

    // Animation loop
    const animate = () => {
      if (!isMounted) return;
      
      frameRef.current = requestAnimationFrame(animate);
      
      if (controlsRef.current) {
        controlsRef.current.update();
      }
      
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    
    animate();

    // Handle window resize
    const handleResize = () => {
      if (!isMounted || !containerRef.current) return;
      
      const newWidth = containerRef.current.clientWidth;
      const newHeight = containerRef.current.clientHeight;
      
      if (cameraRef.current) {
        cameraRef.current.aspect = newWidth / newHeight;
        cameraRef.current.updateProjectionMatrix();
      }
      
      if (rendererRef.current) {
        rendererRef.current.setSize(newWidth, newHeight);
      }
    };
    
    window.addEventListener('resize', handleResize);

    // Cleanup function
    return () => {
      isMounted = false;
      
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      
      window.removeEventListener('resize', handleResize);
      
      if (sceneRef.current) {
        sceneRef.current.traverse((object) => {
          if (object.geometry) {
            object.geometry.dispose();
          }
          
          if (object.material) {
            if (Array.isArray(object.material)) {
              object.material.forEach(material => {
                if (material.map) material.map.dispose();
                material.dispose();
              });
            } else {
              if (object.material.map) object.material.map.dispose();
              object.material.dispose();
            }
          }
        });
      }
      
      if (rendererRef.current) {
        rendererRef.current.dispose();
        
        if (containerRef.current) {
          const rendererElement = rendererRef.current.domElement;
          setTimeout(() => {
            try {
              if (containerRef.current && containerRef.current.contains(rendererElement)) {
                containerRef.current.removeChild(rendererElement);
              }
            } catch (e) {
              console.log("Cleanup already handled by React:", e);
            }
          }, 0);
        }
      }
      
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      vectorRef.current = null;
      rendererRef.current = null;
    };
  }, []); // Empty dependency array - only run once on mount

  // Memoize the new coordinates calculation to prevent unnecessary updates
  const newCoords = useMemo(() => {
    return calculateBlochCoordinates(safeState);
  }, [safeState, calculateBlochCoordinates]);

  // Update arrow when coordinates actually change - with stable comparison
  useEffect(() => {
    if (!vectorRef.current) return;
    
    try {
      // Only update if coordinates actually changed
      if (blochCoords.x !== newCoords.x || blochCoords.y !== newCoords.y || blochCoords.z !== newCoords.z) {
        setBlochCoords(newCoords);
        
        const direction = new THREE.Vector3(
          newCoords.x, 
          newCoords.y, 
          newCoords.z
        ).normalize();
        
        vectorRef.current.setDirection(direction);
      }
    } catch (error) {
      console.error("Error updating vector:", error);
    }
  }, [newCoords, blochCoords]);

  // Phase Info Overlay Component
  const PhaseInfoOverlay = ({ blochCoords }) => {
    if (!blochCoords || typeof blochCoords.phaseAlpha === 'undefined') {
      return null;
    }
    
    return (
      <div className="mt-4 bg-white p-3 rounded-lg text-sm border border-gray-200 shadow-md w-full">
        <h4 className="font-medium text-center mb-2 text-gray-800 border-b pb-1">Phase & Amplitude</h4>
        <div className="grid grid-cols-2 gap-x-2 gap-y-1">
          <div>
            <span className="text-blue-600 font-medium">State |0⟩:</span>
          </div>
          <div>
            <span className="text-purple-600 font-medium">State |1⟩:</span>
          </div>
          <div>
            <span className="text-blue-600">Phase:</span> {blochCoords.phaseAlpha.toFixed(1)}°
          </div>
          <div>
            <span className="text-purple-600">Phase:</span> {blochCoords.phaseBeta.toFixed(1)}°
          </div>
          <div>
            <span className="text-blue-600">Amplitude:</span> {blochCoords.magAlpha.toFixed(2)}
          </div>
          <div>
            <span className="text-purple-600">Amplitude:</span> {blochCoords.magBeta.toFixed(2)}
          </div>
          <div className="col-span-2 pt-1 mt-1 border-t text-center">
            <span className="text-indigo-600 font-medium">Relative Phase: </span>
            {blochCoords.relativePhase.toFixed(1)}°
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full flex flex-col">
      <div 
        ref={containerRef} 
        className="w-full h-64 md:h-80 rounded-lg"
        style={{ touchAction: 'none' }}
      />
      <PhaseInfoOverlay blochCoords={blochCoords} />
    </div>
  );
};

export default Bloch3D;