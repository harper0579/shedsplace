'use client';
export const dynamic = 'force-dynamic';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import {
  calcQuote,
  PAYMENT_METHODS,
  getTargetSetupDate,
} from '../../lib/pricing';
import {
  PRODUCTS,
  SIZES,
  BUILD_OPTIONS,
  DELIVERY_ZONES,
  getBuilderLists,
  formatCAD,
  formatOrderDispatch,
} from '../../lib/catalog';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';

export default function Configurator() {
  const [step, setStep] = useState(0); // 0 to 5
  const [selectedProduct, setSelectedProduct] = useState(PRODUCTS[0]);
  const [selectedSizeId, setSelectedSizeId] = useState('10x12');
  const [roofStyle, setRoofStyle] = useState('gable'); // gable, saltbox, leanto, gambrel, hip
  const [roofPitch, setRoofPitch] = useState('4:12'); // 3:12, 4:12, 6:12
  const [roofingType, setRoofingType] = useState('metal'); // metal, shingle
  const [roofColor, setRoofColor] = useState('black');
  const [doorType, setDoorType] = useState('single'); // single, double, garage
  const [windowCount, setWindowCount] = useState(2);
  const [windowPlacement, setWindowPlacement] = useState('Side'); // Side, Front, Back, Both sides
  const [wallColor, setWallColor] = useState('black');
  const [trimColor, setTrimColor] = useState('cedar');
  const [foundation, setFoundation] = useState('skids'); // skids, gravel
  const [selectedOptionIds, setSelectedOptionIds] = useState([]);
  const [deliveryId, setDeliveryId] = useState(DELIVERY_ZONES[0].id);
  const [qty, setQty] = useState(1);

  // View toggles
  const [isNight, setIsNight] = useState(false);
  const [isWinter, setIsWinter] = useState(false);
  const [showDims, setShowDims] = useState(true);
  const [isInside, setIsInside] = useState(false);
  const [cameraAngle, setCameraAngle] = useState(0);

  // Customer info & Checkout
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('Quispamsis');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [agreedToPrice, setAgreedToPrice] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [dispatchTab, setDispatchTab] = useState('hardware');
  const [savedDesigns, setSavedDesigns] = useState([]);
  const [designNameInput, setDesignNameInput] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [printSheetOpen, setPrintSheetOpen] = useState(false);

  // Three.js Refs
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const shedGroupRef = useRef(null);

  // Load saved designs from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('placed_designs_v1');
      if (stored) setSavedDesigns(JSON.parse(stored));
    } catch {}
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2500);
  };

  // Pricing calculations
  const isLuxuryProduct = selectedProduct.category === 'Luxury Sheds';
  const activeSizeObj = SIZES.find((s) => s.id === selectedSizeId) || SIZES[1];
  const basePrice = isLuxuryProduct ? activeSizeObj.base : selectedProduct.base;
  const apiSizeKey = isLuxuryProduct ? activeSizeObj.id : selectedProduct.defaultSize;
  const activeProductLabel = isLuxuryProduct ? activeSizeObj.label : selectedProduct.name;

  // Roof style extra costs
  const roofExtras = {
    gable: 0,
    saltbox: 399,
    leanto: 299,
    gambrel: 599,
    hip: 699,
  };
  const roofStyleCost = roofExtras[roofStyle] || 0;

  // Door extra costs
  const doorExtras = {
    single: 0,
    double: 349,
    garage: 899,
  };
  const doorCost = doorExtras[doorType] || 0;

  const optionsTotal = selectedOptionIds.reduce((sum, id) => {
    const opt = BUILD_OPTIONS.find((o) => o.id === id);
    return sum + (opt ? opt.price : 0);
  }, 0);

  const deliveryObj = DELIVERY_ZONES.find((z) => z.id === deliveryId) || DELIVERY_ZONES[0];

  const totalBaseAndExtras = basePrice + roofStyleCost + doorCost + optionsTotal;
  const quote = calcQuote({
    base: totalBaseAndExtras,
    options: 0, // already included in totalBaseAndExtras
    delivery: deliveryObj.price,
    qty,
  });

  const targetSetupDate = getTargetSetupDate();

  const { materials, cuts } = getBuilderLists({
    sizeId: apiSizeKey,
    productId: selectedProduct.id,
    selectedOptionIds,
  });

  const toggleOption = (id) => {
    setSelectedOptionIds((prev) => {
      const next = prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id];
      // Sync gravel pad with foundation
      if (id === 'gravel-pad') {
        setFoundation(next.includes('gravel-pad') ? 'gravel' : 'skids');
      }
      return next;
    });
  };

  const handleFoundationChange = (val) => {
    setFoundation(val);
    setSelectedOptionIds((prev) => {
      if (val === 'gravel' && !prev.includes('gravel-pad')) return [...prev, 'gravel-pad'];
      if (val === 'skids' && prev.includes('gravel-pad')) return prev.filter((id) => id !== 'gravel-pad');
      return prev;
    });
  };

  // Setup Three.js Scene
  useEffect(() => {
    if (!mountRef.current) return;
    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(12, 9, 14);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    mountRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.02; // Don't go below ground
    controls.minDistance = 6;
    controls.maxDistance = 35;
    controlsRef.current = controls;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff8ee, 1.2);
    dirLight.position.set(20, 30, 20);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    scene.add(dirLight);

    const shedGroup = new THREE.Group();
    scene.add(shedGroup);
    shedGroupRef.current = shedGroup;

    let animationFrameId;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!mountRef.current || !renderer || !camera) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Update Three.js Model based on configuration
  useEffect(() => {
    if (!shedGroupRef.current) return;
    const group = shedGroupRef.current;

    // Clear existing children
    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }

    // Determine dimensions from size
    let widthDim = 3.0; // X (feet converted roughly or scale)
    let depthDim = 3.6; // Z
    let heightDim = 2.4; // Y wall

    if (selectedSizeId === '8x10') { widthDim = 2.8; depthDim = 3.4; }
    else if (selectedSizeId === '10x12') { widthDim = 3.4; depthDim = 4.0; }
    else if (selectedSizeId === '10x16') { widthDim = 3.4; depthDim = 5.2; }
    else if (selectedSizeId === '12x16') { widthDim = 4.0; depthDim = 5.2; }
    else if (selectedSizeId === '18x10-full-station') { widthDim = 5.8; depthDim = 3.4; }

    // Colors
    const wallHex = wallColor === 'black' ? 0x161816 : wallColor === 'gray' ? 0x4a4f4d : wallColor === 'white' ? 0xf0f2ef : 0x2b382d;
    const trimHex = trimColor === 'cedar' ? 0xb07a45 : trimColor === 'black' ? 0x111111 : 0xe5e5e5;
    const roofHex = roofColor === 'black' ? 0x1a1d1a : roofColor === 'charcoal' ? 0x333935 : roofColor === 'green' ? 0x1e4530 : 0x8a2be2;

    // Floor / Foundation
    const floorGeo = new THREE.BoxGeometry(widthDim + 0.2, 0.2, depthDim + 0.2);
    const floorMat = new THREE.MeshStandardMaterial({ color: foundation === 'gravel' ? 0x8c8275 : 0x54402d });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = 0.1;
    floorMesh.castShadow = true;
    floorMesh.receiveShadow = true;
    group.add(floorMesh);

    // Walls (Box with cutout or 4 walls)
    const wallMaterial = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 0.8 });
    
    // Front Wall
    const frontWallGeo = new THREE.BoxGeometry(widthDim, heightDim, 0.15);
    const frontWall = new THREE.Mesh(frontWallGeo, wallMaterial);
    frontWall.position.set(0, heightDim / 2 + 0.2, depthDim / 2);
    frontWall.castShadow = true;
    frontWall.receiveShadow = true;
    group.add(frontWall);

    // Back Wall
    const backWall = new THREE.Mesh(frontWallGeo, wallMaterial);
    backWall.position.set(0, heightDim / 2 + 0.2, -depthDim / 2);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    group.add(backWall);

    // Side Walls
    const sideWallGeo = new THREE.BoxGeometry(0.15, heightDim, depthDim);
    const leftWall = new THREE.Mesh(sideWallGeo, wallMaterial);
    leftWall.position.set(-widthDim / 2, heightDim / 2 + 0.2, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    group.add(leftWall);

    const rightWall = new THREE.Mesh(sideWallGeo, wallMaterial);
    rightWall.position.set(widthDim / 2, heightDim / 2 + 0.2, 0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    group.add(rightWall);

    // Door
    const doorW = doorType === 'double' ? 1.6 : doorType === 'garage' ? 2.2 : 0.9;
    const doorH = doorType === 'garage' ? 2.0 : 1.9;
    const doorGeo = new THREE.BoxGeometry(doorW, doorH, 0.08);
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5 });
    const doorMesh = new THREE.Mesh(doorGeo, doorMat);
    doorMesh.position.set(0, doorH / 2 + 0.2, depthDim / 2 + 0.05);
    doorMesh.castShadow = true;
    group.add(doorMesh);

    // Cedar Trim around Door
    const trimMat = new THREE.MeshStandardMaterial({ color: trimHex, roughness: 0.7 });
    const leftTrimGeo = new THREE.BoxGeometry(0.1, doorH + 0.1, 0.12);
    const leftTrim = new THREE.Mesh(leftTrimGeo, trimMat);
    leftTrim.position.set(-doorW / 2 - 0.05, doorH / 2 + 0.2, depthDim / 2 + 0.06);
    group.add(leftTrim);
    const rightTrim = leftTrim.clone();
    rightTrim.position.x = doorW / 2 + 0.05;
    group.add(rightTrim);

    // Windows
    if (windowCount > 0) {
      const winGeo = new THREE.BoxGeometry(0.6, 0.8, 0.08);
      const winMat = new THREE.MeshStandardMaterial({ color: 0xddeef4, roughness: 0.2, metalness: 0.8 });
      for (let i = 0; i < windowCount; i++) {
        const win = new THREE.Mesh(winGeo, winMat);
        if (windowPlacement === 'Side') {
          win.position.set(widthDim / 2 + 0.06, heightDim * 0.6, (i - (windowCount - 1) / 2) * 0.9);
        } else if (windowPlacement === 'Front') {
          const xOffset = i === 0 ? -widthDim / 4 : widthDim / 4;
          win.position.set(xOffset, heightDim * 0.6, depthDim / 2 + 0.06);
        } else {
          win.position.set(-widthDim / 2 - 0.06, heightDim * 0.6, (i - (windowCount - 1) / 2) * 0.9);
        }
        group.add(win);
      }
    }

    // Roof
    const roofMaterial = new THREE.MeshStandardMaterial({ color: roofHex, roughness: 0.4, metalness: roofingType === 'metal' ? 0.7 : 0.1 });
    if (roofStyle === 'gable' || roofStyle === 'saltbox') {
      const roofPeakH = 1.2;
      const roofGeo = new THREE.BoxGeometry(widthDim + 0.4, 0.12, depthDim + 0.4);
      // Left and right slopes
      const leftRoof = new THREE.Mesh(roofGeo, roofMaterial);
      leftRoof.position.set(-widthDim / 4, heightDim + 0.2 + roofPeakH / 2, 0);
      leftRoof.rotation.z = Math.PI / 6;
      leftRoof.castShadow = true;
      group.add(leftRoof);

      const rightRoof = new THREE.Mesh(roofGeo, roofMaterial);
      rightRoof.position.set(widthDim / 4, heightDim + 0.2 + roofPeakH / 2, 0);
      rightRoof.rotation.z = -Math.PI / 6;
      rightRoof.castShadow = true;
      group.add(rightRoof);
    } else if (roofStyle === 'leanto') {
      const leanGeo = new THREE.BoxGeometry(widthDim + 0.4, 0.12, depthDim + 0.4);
      const leanRoof = new THREE.Mesh(leanGeo, roofMaterial);
      leanRoof.position.set(0, heightDim + 0.6, 0);
      leanRoof.rotation.x = Math.PI / 12;
      leanRoof.castShadow = true;
      group.add(leanRoof);
    } else {
      // Default gable for gambrel/hip in preview
      const roofGeo = new THREE.BoxGeometry(widthDim + 0.4, 0.15, depthDim + 0.4);
      const roof = new THREE.Mesh(roofGeo, roofMaterial);
      roof.position.set(0, heightDim + 0.7, 0);
      roof.castShadow = true;
      group.add(roof);
    }

    // Winter snow on roof if isWinter
    if (isWinter) {
      const snowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
      const snowGeo = new THREE.BoxGeometry(widthDim + 0.3, 0.05, depthDim + 0.3);
      const snow = new THREE.Mesh(snowGeo, snowMat);
      snow.position.set(0, heightDim + 1.3, 0);
      group.add(snow);
    }

    // Inside view camera adjustment
    if (cameraRef.current && controlsRef.current) {
      if (isInside) {
        cameraRef.current.position.set(0, 1.2, 0);
        controlsRef.current.target.set(0, 1.2, 2);
      } else {
        cameraRef.current.position.set(12, 9, 14);
        controlsRef.current.target.set(0, 1.5, 0);
      }
    }
  }, [selectedSizeId, roofStyle, roofingType, roofColor, doorType, windowCount, windowPlacement, wallColor, trimColor, foundation, isWinter, isInside]);

  // Stage Control helpers
  const handleRotate = (dir) => {
    if (!controlsRef.current || !cameraRef.current) return;
    const angleDelta = dir === 'left' ? Math.PI / 6 : -Math.PI / 6;
    setCameraAngle((prev) => {
      const newAngle = prev + angleDelta;
      const radius = 18;
      cameraRef.current.position.x = Math.sin(newAngle) * radius;
      cameraRef.current.position.z = Math.cos(newAngle) * radius;
      controlsRef.current.update();
      return newAngle;
    });
  };

  const handleResetView = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(12, 9, 14);
    controlsRef.current.target.set(0, 1.5, 0);
    setIsInside(false);
    setCameraAngle(0);
    controlsRef.current.update();
  };

  const handleSaveImage = () => {
    if (!rendererRef.current) return;
    const url = rendererRef.current.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `placed-${selectedProduct.slug}-${selectedSizeId}.png`;
    a.click();
    showToast('Design snapshot downloaded!');
  };

  const handleSaveDesignLocal = () => {
    const designCode = `PLACED-${selectedProduct.id.toUpperCase()}-${selectedSizeId.toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const newEntry = {
      code: designCode,
      name: designNameInput.trim() || `${selectedProduct.name} (${activeSizeObj.label})`,
      productName: activeProductLabel,
      sizeId: apiSizeKey,
      total: quote.total,
      date: new Date().toLocaleDateString(),
      starred: false,
    };
    const updated = [newEntry, ...savedDesigns];
    setSavedDesigns(updated);
    try {
      localStorage.setItem('placed_designs_v1', JSON.stringify(updated));
    } catch {}
    setDesignNameInput('');
    showToast(`Design saved! Code: ${designCode}`);
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!agreedToPrice) {
      setErrorMsg('Please agree to the final price and 30% upfront deposit.');
      return;
    }

    setSubmitting(true);
    try {
      const orderNo = `PL-${Math.floor(100000 + Math.random() * 900000)}`;
      const optionNames = selectedOptionIds.map((id) => BUILD_OPTIONS.find((o) => o.id === id)?.name).filter(Boolean);
      const paymentMethodLabel = PAYMENT_METHODS.find((p) => p.id === paymentMethod)?.label || 'Credit Card';

      const dispatch = formatOrderDispatch({
        orderNo,
        customerName: name.trim(),
        customerEmail: email.trim(),
        location,
        productName: `${activeProductLabel} (${roofStyle} roof, ${doorType} door)`,
        optionNames,
        deliveryLabel: deliveryObj.label,
        qty,
        paymentMethodLabel,
        quote,
        materials,
        cuts,
        notes: notes.trim(),
        setupTargetDate: targetSetupDate,
      });

      // Submit to server API
      const res = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNo,
          size: apiSizeKey,
          productId: selectedProduct.id,
          productName: activeProductLabel,
          base: totalBaseAndExtras,
          delivery: deliveryObj.price,
          qty,
          selectedOptionIds,
          deliveryLabel: deliveryObj.label,
          paymentMethod,
          customer: { name: name.trim(), email: email.trim(), location, notes: notes.trim() },
          quote,
          dispatch,
          setupTargetDate,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit quote order.');

      setReceipt({
        orderNo,
        customerName: name.trim(),
        customerEmail: email.trim(),
        productName: activeProductLabel,
        quote,
        dispatch,
        setupTargetDate,
        paymentMethodLabel,
      });
      showToast('Order successfully placed! 30% deposit checkout initialized.');
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#eef0ea] dark:bg-[#141714] text-[#131613] dark:text-[#eef1ec]">
      <SiteHeader />

      {/* Top Builder Navigation Bar */}
      <div className="bg-white dark:bg-[#1d201d] border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center justify-between flex-wrap gap-3 z-20">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 bg-black text-white font-black grid place-items-center rounded-lg text-sm">P</span>
          <div>
            <span className="font-extrabold tracking-wide text-lg">PLACED 3D CAD CONFIGURATOR</span>
            <span className="text-xs text-gray-500 ml-2 hidden sm:inline">Quispamsis Shop-Built Cedar & Black</span>
          </div>
        </div>

        {/* Wizard Steps Navigation */}
        <div className="flex bg-gray-100 dark:bg-[#232723] p-1 rounded-full border border-gray-200 dark:border-gray-700 overflow-x-auto max-w-full">
          {['1. Size', '2. Roof', '3. Doors & Windows', '4. Colors', '5. Add-ons', '6. Review'].map((label, idx) => (
            <button
              key={idx}
              onClick={() => setStep(idx)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                step === idx ? 'bg-black text-white dark:bg-white dark:text-black shadow' : 'text-gray-600 dark:text-gray-400 hover:text-black'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={handleSaveDesignLocal}
          className="bg-[#1e5b38] hover:bg-[#2c7a4b] text-white font-bold px-4 py-2 rounded-lg text-sm shadow transition"
        >
          Save Design
        </button>
      </div>

      {/* Main Layout: 3D Stage on Right/Left, Wizard Sidebar */}
      <div className="flex-1 flex flex-col lg:flex-row relative min-h-[600px]">
        
        {/* Sidebar Panel */}
        <aside className="w-full lg:w-[410px] bg-white dark:bg-[#1d201d] border-r border-gray-200 dark:border-gray-800 p-5 overflow-y-auto z-10 flex flex-col justify-between">
          <div>
            {/* STEP 0: SIZE */}
            {step === 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#1e5b38] mb-1">Step 1 of 6</p>
                <h2 className="text-2xl font-black mb-1">Select Structure & Size</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Pick your model and footprint. Our shop-built timber framing uses 16-inch O.C. studs and 42 PSF snow loads.
                </p>

                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">Model</label>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {PRODUCTS.map((prod) => (
                    <button
                      key={prod.id}
                      onClick={() => {
                        setSelectedProduct(prod);
                        setSelectedSizeId(prod.defaultSize);
                      }}
                      className={`p-3 rounded-xl border text-left transition ${
                        selectedProduct.id === prod.id
                          ? 'border-[#1e5b38] bg-[#e3efe6] dark:bg-[#22392a]'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <span className="font-bold text-sm block">{prod.name}</span>
                      <span className="text-xs text-gray-500 block mt-1">{prod.subtitle}</span>
                    </button>
                  ))}
                </div>

                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">Footprint Size</label>
                <div className="space-y-2 mb-4">
                  {SIZES.map((sz) => (
                    <button
                      key={sz.id}
                      onClick={() => setSelectedSizeId(sz.id)}
                      className={`w-full p-3 rounded-xl border flex items-center justify-between text-left transition ${
                        selectedSizeId === sz.id
                          ? 'border-[#1e5b38] bg-[#e3efe6] dark:bg-[#22392a]'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <div>
                        <span className="font-bold text-sm block">{sz.label}</span>
                        <span className="text-xs text-gray-500">{sz.footprint} footprint</span>
                      </div>
                      <span className="font-bold text-sm text-[#1e5b38]">{formatCAD(sz.base)}</span>
                    </button>
                  ))}
                </div>

                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">Foundation Option</label>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {[
                    { id: 'skids', label: '4×4 Pressure-Treated Skids', desc: 'Included standard' },
                    { id: 'gravel', label: 'Compacted Gravel Pad', desc: '+$350 site prep' },
                  ].map((fnd) => (
                    <button
                      key={fnd.id}
                      onClick={() => handleFoundationChange(fnd.id)}
                      className={`p-3 rounded-xl border text-left transition ${
                        foundation === fnd.id
                          ? 'border-[#1e5b38] bg-[#e3efe6] dark:bg-[#22392a]'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <span className="font-bold text-xs block">{fnd.label}</span>
                      <span className="text-[11px] text-gray-500 block mt-0.5">{fnd.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 1: ROOF */}
            {step === 1 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#1e5b38] mb-1">Step 2 of 6</p>
                <h2 className="text-2xl font-black mb-1">Roof Style & Material</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Gable is included standard. Saltbox, lean-to, gambrel, and hip profiles add architectural presence.
                </p>

                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">Roof Style</label>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {[
                    { id: 'gable', name: 'Classic Gable', price: '+$0', desc: 'Included' },
                    { id: 'saltbox', name: 'Saltbox Roof', price: '+$399', desc: 'Asymmetric profile' },
                    { id: 'leanto', name: 'Monoslope Lean-to', price: '+$299', desc: 'Modern slope' },
                    { id: 'gambrel', name: 'Barn Gambrel', price: '+$599', desc: 'Maximum loft' },
                    { id: 'hip', name: 'Hip Roof', price: '+$699', desc: 'Four-sided slope' },
                  ].map((rf) => (
                    <button
                      key={rf.id}
                      onClick={() => setRoofStyle(rf.id)}
                      className={`p-3 rounded-xl border text-left transition ${
                        roofStyle === rf.id
                          ? 'border-[#1e5b38] bg-[#e3efe6] dark:bg-[#22392a]'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <span className="font-bold text-sm block">{rf.name}</span>
                      <span className="text-xs text-[#1e5b38] font-bold block mt-1">{rf.price}</span>
                    </button>
                  ))}
                </div>

                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">Roofing Material & Color</label>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {[
                    { id: 'metal', name: 'Matte Black Standing Metal', desc: 'Standard / 29-gauge' },
                    { id: 'shingle', name: 'IKO Architectural Shingles', desc: '+ $399' },
                  ].map((mat) => (
                    <button
                      key={mat.id}
                      onClick={() => setRoofingType(mat.id)}
                      className={`p-3 rounded-xl border text-left transition ${
                        roofingType === mat.id
                          ? 'border-[#1e5b38] bg-[#e3efe6] dark:bg-[#22392a]'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <span className="font-bold text-xs block">{mat.name}</span>
                      <span className="text-[11px] text-gray-500 block mt-0.5">{mat.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 2: DOORS & WINDOWS */}
            {step === 2 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#1e5b38] mb-1">Step 3 of 6</p>
                <h2 className="text-2xl font-black mb-1">Doors & Windows</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Customize entry doors and architectural windows for natural light and gear access.
                </p>

                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">Door Style</label>
                <div className="space-y-2 mb-4">
                  {[
                    { id: 'single', name: 'Single Cedar-Trimmed Door', price: 'Included', desc: '36" solid core with black hardware' },
                    { id: 'double', name: 'Double Carriage Doors', price: '+$349', desc: '60" wide double entry with strap hinges' },
                    { id: 'garage', name: 'Panelled Roll-Up Door', price: '+$899', desc: 'Wide sectional garage door' },
                  ].map((d) => (
                    <button
                      key={d.id}
                      onClick={() => setDoorType(d.id)}
                      className={`w-full p-3 rounded-xl border flex items-center justify-between text-left transition ${
                        doorType === d.id
                          ? 'border-[#1e5b38] bg-[#e3efe6] dark:bg-[#22392a]'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <div>
                        <span className="font-bold text-sm block">{d.name}</span>
                        <span className="text-xs text-gray-500">{d.desc}</span>
                      </div>
                      <span className="font-bold text-sm text-[#1e5b38]">{d.price}</span>
                    </button>
                  ))}
                </div>

                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">Window Count: {windowCount}</label>
                <div className="flex gap-2 mb-4">
                  {[0, 1, 2, 3].map((cnt) => (
                    <button
                      key={cnt}
                      onClick={() => setWindowCount(cnt)}
                      className={`flex-1 py-2.5 rounded-xl border font-bold text-sm transition ${
                        windowCount === cnt
                          ? 'bg-black text-white dark:bg-white dark:text-black border-black'
                          : 'bg-white dark:bg-[#232723] border-gray-200 dark:border-gray-700'
                      }`}
                    >
                      {cnt} Windows
                    </button>
                  ))}
                </div>

                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">Window Placement</label>
                <select
                  value={windowPlacement}
                  onChange={(e) => setWindowPlacement(e.target.value)}
                  className="w-full bg-white dark:bg-[#232723] border border-gray-300 dark:border-gray-700 rounded-xl p-3 text-sm font-semibold mb-4"
                >
                  <option value="Side">Side Walls</option>
                  <option value="Front">Front Wall (Flanking Door)</option>
                  <option value="Back">Back Wall</option>
                </select>
              </div>
            )}

            {/* STEP 3: COLORS */}
            {step === 3 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#1e5b38] mb-1">Step 4 of 6</p>
                <h2 className="text-2xl font-black mb-1">Exterior Finish & Trim</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Select your wall siding color and Western Red Cedar accent trim.
                </p>

                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">Wall Siding Color</label>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {[
                    { id: 'black', name: 'Obsidian Black', hex: '#161816' },
                    { id: 'gray', name: 'Fundy Gray', hex: '#4a4f4d' },
                    { id: 'green', name: 'Forest Pine', hex: '#2b382d' },
                    { id: 'white', name: 'Nordic White', hex: '#eef1ec' },
                  ].map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setWallColor(c.id)}
                      className={`p-3 rounded-xl border flex items-center gap-3 transition ${
                        wallColor === c.id
                          ? 'border-[#1e5b38] bg-[#e3efe6] dark:bg-[#22392a]'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-full border border-gray-400" style={{ backgroundColor: c.hex }} />
                      <span className="font-bold text-xs">{c.name}</span>
                    </button>
                  ))}
                </div>

                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">Trim Accent</label>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {[
                    { id: 'cedar', name: 'Western Red Cedar', hex: '#b07a45' },
                    { id: 'black', name: 'Solid Black Trim', hex: '#111111' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setTrimColor(t.id)}
                      className={`p-3 rounded-xl border flex items-center gap-3 transition ${
                        trimColor === t.id
                          ? 'border-[#1e5b38] bg-[#e3efe6] dark:bg-[#22392a]'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-full border border-gray-400" style={{ backgroundColor: t.hex }} />
                      <span className="font-bold text-xs">{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 4: ADD-ONS */}
            {step === 4 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#1e5b38] mb-1">Step 5 of 6</p>
                <h2 className="text-2xl font-black mb-1">Options & Add-ons</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Enhance your build with insulation, electrical rough-in, gravel pad, or ramp packages.
                </p>

                <div className="space-y-2.5 mb-4">
                  {BUILD_OPTIONS.map((opt) => {
                    const isSelected = selectedOptionIds.includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        onClick={() => toggleOption(opt.id)}
                        className={`w-full p-3 rounded-xl border flex items-start gap-3 text-left transition ${
                          isSelected
                            ? 'border-[#1e5b38] bg-[#e3efe6] dark:bg-[#22392a]'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center font-bold text-xs text-white mt-0.5 ${isSelected ? 'bg-[#1e5b38] border-[#1e5b38]' : 'border-gray-300'}`}>
                          {isSelected ? '✓' : ''}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-sm">{opt.name}</span>
                            <span className="font-bold text-sm text-[#1e5b38]">{formatCAD(opt.price)}</span>
                          </div>
                          <span className="text-xs text-gray-500 block mt-0.5">{opt.note}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 block">Delivery Zone</label>
                <div className="space-y-2 mb-4">
                  {DELIVERY_ZONES.map((zone) => (
                    <button
                      key={zone.id}
                      onClick={() => setDeliveryId(zone.id)}
                      className={`w-full p-3 rounded-xl border flex items-center justify-between text-left transition ${
                        deliveryId === zone.id
                          ? 'border-[#1e5b38] bg-[#e3efe6] dark:bg-[#22392a]'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-400'
                      }`}
                    >
                      <span className="font-bold text-xs">{zone.label}</span>
                      <span className="font-bold text-xs text-[#1e5b38]">{formatCAD(zone.price)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 5: REVIEW & CHECKOUT */}
            {step === 5 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#1e5b38] mb-1">Step 6 of 6</p>
                <h2 className="text-2xl font-black mb-1">Review & Checkout</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Review your custom build specifications, pricing with 15% NB HST, and securely book with a 30% upfront deposit.
                </p>

                {receipt ? (
                  <div className="bg-[#e3efe6] dark:bg-[#22392a] border border-[#1e5b38] rounded-xl p-4 mb-4">
                    <h3 className="font-extrabold text-lg text-[#1e5b38] dark:text-[#63c48d] mb-1">Order Confirmed! ({receipt.orderNo})</h3>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-3">
                      Thank you, {receipt.customerName}! Your 30% deposit ({formatCAD(receipt.quote.deposit)}) has been processed. We have emailed the hardware store material list and builder cut list for your target setup date: <strong>{receipt.setupTargetDate}</strong>.
                    </p>
                    <button
                      onClick={() => setReceipt(null)}
                      className="w-full bg-black text-white dark:bg-white dark:text-black font-bold py-2 rounded-lg text-xs"
                    >
                      Configure Another Build
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitOrder} className="space-y-4">
                    <div className="bg-gray-50 dark:bg-[#232723] p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm space-y-2">
                      <div className="flex justify-between font-bold">
                        <span>{activeProductLabel} ({activeSizeObj.footprint})</span>
                        <span>{formatCAD(basePrice)}</span>
                      </div>
                      {roofStyle !== 'gable' && (
                        <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                          <span>Roof: {roofStyle}</span>
                          <span>+{formatCAD(roofStyleCost)}</span>
                        </div>
                      )}
                      {doorType !== 'single' && (
                        <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                          <span>Door: {doorType}</span>
                          <span>+{formatCAD(doorCost)}</span>
                        </div>
                      )}
                      {selectedOptionIds.map((id) => {
                        const opt = BUILD_OPTIONS.find((o) => o.id === id);
                        return opt ? (
                          <div key={id} className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                            <span>{opt.name}</span>
                            <span>{formatCAD(opt.price)}</span>
                          </div>
                        ) : null;
                      })}
                      <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 border-t pt-2">
                        <span>Delivery ({deliveryObj.label})</span>
                        <span>{formatCAD(deliveryObj.price)}</span>
                      </div>
                      <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                        <span>15% NB HST</span>
                        <span>{formatCAD(quote.hst)}</span>
                      </div>
                      <div className="flex justify-between font-black text-base text-[#1e5b38] border-t pt-2">
                        <span>Total Price (CAD)</span>
                        <span>{formatCAD(quote.total)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-sm bg-[#e3efe6] dark:bg-[#22392a] p-2 rounded-lg text-[#1e5b38] dark:text-[#63c48d]">
                        <span>30% Upfront Deposit Due Now</span>
                        <span>{formatCAD(quote.deposit)}</span>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1 block">Full Name</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Marc Leblanc"
                        className="w-full bg-white dark:bg-[#232723] border border-gray-300 dark:border-gray-700 rounded-xl p-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1 block">Email Address</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="marc@example.com"
                        className="w-full bg-white dark:bg-[#232723] border border-gray-300 dark:border-gray-700 rounded-xl p-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1 block">New Brunswick Town</label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Quispamsis"
                        className="w-full bg-white dark:bg-[#232723] border border-gray-300 dark:border-gray-700 rounded-xl p-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1 block">Payment Method</label>
                      <div className="grid grid-cols-3 gap-2">
                        {PAYMENT_METHODS.map((pm) => (
                          <button
                            key={pm.id}
                            type="button"
                            onClick={() => setPaymentMethod(pm.id)}
                            className={`p-2.5 rounded-xl border text-center font-bold text-xs transition ${
                              paymentMethod === pm.id
                                ? 'border-[#1e5b38] bg-[#e3efe6] dark:bg-[#22392a] text-[#1e5b38]'
                                : 'border-gray-200 dark:border-gray-700 text-gray-600'
                            }`}
                          >
                            {pm.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 pt-2">
                      <input
                        type="checkbox"
                        id="agree"
                        checked={agreedToPrice}
                        onChange={(e) => setAgreedToPrice(e.target.checked)}
                        className="w-4 h-4 mt-0.5 accent-[#1e5b38] rounded cursor-pointer"
                      />
                      <label htmlFor="agree" className="text-xs text-gray-600 dark:text-gray-300 cursor-pointer">
                        I agree to the final price, 30% upfront deposit ({formatCAD(quote.deposit)}), and 14-day setup schedule in Southern New Brunswick.
                      </label>
                    </div>

                    {errorMsg && <p className="text-xs text-red-600 font-bold">{errorMsg}</p>}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#1e5b38] hover:bg-[#2c7a4b] text-white font-bold py-3.5 rounded-xl text-sm shadow transition disabled:opacity-50"
                    >
                      {submitting ? 'Processing 30% Deposit...' : `Pay ${formatCAD(quote.deposit)} Deposit & Start Build`}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Wizard Navigation Footer */}
          <div className="flex gap-2 mt-6 pt-4 border-t border-gray-200 dark:border-gray-800">
            {step > 0 && (
              <button
                onClick={() => setStep(step - 1)}
                className="flex-1 bg-gray-100 dark:bg-[#232723] hover:bg-gray-200 font-bold py-2.5 rounded-xl text-sm transition"
              >
                ← Back
              </button>
            )}
            {step < 5 && (
              <button
                onClick={() => setStep(step + 1)}
                className="flex-1 bg-[#1e5b38] hover:bg-[#2c7a4b] text-white font-bold py-2.5 rounded-xl text-sm transition"
              >
                Next Step →
              </button>
            )}
          </div>
        </aside>

        {/* 3D Stage Viewer */}
        <div className="flex-1 relative min-h-[450px] bg-gradient-to-b from-[#cfd8cc] via-[#e8ebe2] to-[#dfe3d8] dark:from-[#232a23] dark:via-[#2a302a] dark:to-[#222722]">
          <div ref={mountRef} className="absolute inset-0" />

          {/* Stage Controls Overlay */}
          <div className="absolute top-4 right-4 z-10 flex flex-wrap gap-2 justify-end">
            <button
              onClick={() => handleRotate('left')}
              className="px-3 py-2 bg-white dark:bg-[#1d201d] border border-gray-300 dark:border-gray-700 rounded-lg text-xs font-bold shadow hover:border-[#1e5b38]"
              title="Rotate Left"
            >
              ↺ Rotate
            </button>
            <button
              onClick={() => handleRotate('right')}
              className="px-3 py-2 bg-white dark:bg-[#1d201d] border border-gray-300 dark:border-gray-700 rounded-lg text-xs font-bold shadow hover:border-[#1e5b38]"
              title="Rotate Right"
            >
              Rotate ↻
            </button>
            <button
              onClick={() => setIsNight(!isNight)}
              className={`px-3 py-2 border rounded-lg text-xs font-bold shadow transition ${
                isNight ? 'bg-indigo-950 text-white border-indigo-900' : 'bg-white dark:bg-[#1d201d] border-gray-300 dark:border-gray-700'
              }`}
            >
              {isNight ? '🌙 Night' : '☀️ Day'}
            </button>
            <button
              onClick={() => setIsWinter(!isWinter)}
              className={`px-3 py-2 border rounded-lg text-xs font-bold shadow transition ${
                isWinter ? 'bg-sky-100 text-sky-900 border-sky-300' : 'bg-white dark:bg-[#1d201d] border-gray-300 dark:border-gray-700'
              }`}
            >
              {isWinter ? '❄️ Winter' : '🌿 Summer'}
            </button>
            <button
              onClick={handleSaveImage}
              className="px-3 py-2 bg-white dark:bg-[#1d201d] border border-gray-300 dark:border-gray-700 rounded-lg text-xs font-bold shadow hover:border-[#1e5b38]"
            >
              📸 Save PNG
            </button>
            <button
              onClick={handleResetView}
              className="px-3 py-2 bg-white dark:bg-[#1d201d] border border-gray-300 dark:border-gray-700 rounded-lg text-xs font-bold shadow hover:border-[#1e5b38]"
            >
              Reset View
            </button>
          </div>

          <div className="absolute top-4 left-4 z-10">
            <button
              onClick={() => setIsInside(!isInside)}
              className={`px-4 py-2 border rounded-full text-xs font-bold shadow transition ${
                isInside ? 'bg-black text-white border-black' : 'bg-white dark:bg-[#1d201d] text-gray-800 dark:text-white border-gray-300 dark:border-gray-700'
              }`}
            >
              {isInside ? '🏠 View Outside' : '🔍 View Inside'}
            </button>
          </div>

          {/* Dimension overlay banner */}
          <div className="absolute bottom-4 left-4 z-10 bg-black/85 text-white px-4 py-2.5 rounded-xl text-xs backdrop-blur space-y-0.5 shadow-lg">
            <div className="font-bold tracking-wide">{activeProductLabel}</div>
            <div className="text-gray-300">Footprint: {activeSizeObj.footprint} · Roof: {roofStyle} · Door: {doorType}</div>
          </div>
        </div>

      </div>

      {/* Sticky Price Bar */}
      <div className="bg-white dark:bg-[#1d201d] border-t border-gray-200 dark:border-gray-800 p-3.5 sticky bottom-0 z-30 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">{activeProductLabel} ({activeSizeObj.footprint})</span>
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-black font-archivo text-[#1e5b38]">{formatCAD(quote.total)}</span>
                <span className="text-xs text-gray-500">Includes 15% NB HST · Deposit due: <strong className="text-black dark:text-white">{formatCAD(quote.deposit)}</strong></span>
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="flex items-center gap-2 pl-4 border-l border-gray-200 dark:border-gray-700 hidden sm:flex">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Qty:</span>
              <button
                onClick={() => setQty(Math.max(1, qty - 1))}
                disabled={qty <= 1}
                className="w-7 h-7 rounded-lg border border-gray-300 dark:border-gray-700 font-bold grid place-items-center hover:border-[#1e5b38] disabled:opacity-40"
              >
                -
              </button>
              <span className="font-black text-sm w-5 text-center">{qty}</span>
              <button
                onClick={() => setQty(Math.min(9, qty + 1))}
                disabled={qty >= 9}
                className="w-7 h-7 rounded-lg border border-gray-300 dark:border-gray-700 font-bold grid place-items-center hover:border-[#1e5b38] disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setStep(5)}
              className="bg-[#1e5b38] hover:bg-[#2c7a4b] text-white font-bold px-6 py-2.5 rounded-xl text-sm shadow transition"
            >
              Checkout & Review →
            </button>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed left-1/2 bottom-20 -translate-x-1/2 bg-black text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-2xl z-50 animate-bounce">
          {toastMsg}
        </div>
      )}

      <SiteFooter />
    </div>
  );
}
