import React, { useEffect, useRef, useState } from "react";

const App = () => {
  const totalFrames = 382;
  const canvasRef = useRef(null);
  const [images, setImages] = useState([]);
  const [loadedCount, setLoadedCount] = useState(0);
  const [scrollFrame, setScrollFrame] = useState(0);

  const getImagePath = (index) => {
    const frameNumber = String(index).padStart(4, "0");
    return `/src/assets/frame_${frameNumber}.jpeg`; 
  };

  useEffect(() => {
    let loaded = 0;
    const temp = [];
    for (let i = 1; i <= totalFrames; i++) {
      const img = new Image();
      img.src = getImagePath(i);
      img.onload = () => {
        loaded++;
        setLoadedCount(loaded);
        if (loaded === totalFrames) setImages([...temp]);
      };
      img.onerror = () => console.warn("Failed to load", img.src);
      temp.push(img);
    }
  }, []);

  const drawFrame = (index) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const img = images[index];
    if (!canvas || !ctx || !img) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const scale = Math.max(
      canvas.width / img.width,
      canvas.height / img.height
    );
    const newW = img.width * scale;
    const newH = img.height * scale;
    const offsetX = (canvas.width - newW) / 2;
    const offsetY = (canvas.height - newH) / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, offsetX, offsetY, newW, newH);
  };

  useEffect(() => {
    if (images.length === 0) return;

    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const maxScroll = document.body.scrollHeight - window.innerHeight;
      const scrollFraction = scrollTop / maxScroll;
      const frameIndex = Math.min(
        totalFrames - 1,
        Math.floor(scrollFraction * totalFrames)
      );
      setScrollFrame(frameIndex);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [images]);

  useEffect(() => {
    if (images.length > 0) {
      requestAnimationFrame(() => drawFrame(scrollFrame));
    }
  }, [scrollFrame, images]);

  const progress = Math.floor((loadedCount / totalFrames) * 100);

  return (
    <div className="w-full bg-black text-white">
      {loadedCount < totalFrames ? (
        <div className="h-screen flex items-center justify-center">
          <p>Loading... {progress}%</p>
        </div>
      ) : (
        <div className="relative w-full h-[500vh]">
          {/* Scrollable area */}
          <div className="sticky top-0 left-0 h-screen w-full">
            <canvas ref={canvasRef} className="w-full h-full" />
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
