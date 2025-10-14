import React, { useEffect, useRef, useState } from 'react';
import characterSprite from '../assets/character.png';
import doorSprite from '../assets/door.png';

export default function GameWorld({ onEnter }) {
  const canvasRef = useRef(null);
  const keysRef = useRef({});
  const [doorOpen, setDoorOpen] = useState(false);
  const playerRef = useRef({ x: 120, y: 190, frame: 0, dir: 1 });

  const door = { x: 520, y: 150, width: 64, height: 128 };

  useEffect(() => {
    const handleKeyDown = (e) => {
      keysRef.current[e.key] = true;
      // prevent scrolling when using arrow keys
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
    };
    const handleKeyUp = (e) => {
      keysRef.current[e.key] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const characterImg = new Image();
    characterImg.src = characterSprite;
    const doorImg = new Image();
    doorImg.src = doorSprite;

    let animationId;
    let tick = 0;

    const loop = () => {
      tick++;
      // update
      const speed = 2.2;
      const p = playerRef.current;
      if (keysRef.current['ArrowRight']) { p.x += speed; p.dir = 1; }
      if (keysRef.current['ArrowLeft']) { p.x -= speed; p.dir = -1; }
      if (keysRef.current['ArrowUp']) { p.y -= speed; }
      if (keysRef.current['ArrowDown']) { p.y += speed; }

      // frame update when moving
      if (keysRef.current['ArrowRight'] || keysRef.current['ArrowLeft']) {
        p.frame = Math.floor(tick / 6) % 4;
      } else {
        p.frame = 0;
      }

      // detect near door
      const nearDoor = (p.x + 28 > door.x - 10) && (p.x < door.x + door.width + 10) && (Math.abs(p.y - door.y) < 40);
      // open with 'e'
      if (nearDoor && keysRef.current['e']) {
        setDoorOpen(true);
      }

      // clear
      ctx.clearRect(0,0,canvas.width,canvas.height);

      // background
      const grd = ctx.createLinearGradient(0,0,0,canvas.height);
      grd.addColorStop(0, '#1b2630');
      grd.addColorStop(1, '#0b1116');
      ctx.fillStyle = grd;
      ctx.fillRect(0,0,canvas.width,canvas.height);

      // ground
      ctx.fillStyle = '#2f3740';
      ctx.fillRect(0, 280, canvas.width, 60);

      // draw door (use frame 0 or 1)
      const doorFrameX = doorOpen ? 64 : 0;
      ctx.drawImage(doorImg, doorFrameX, 0, 64, 128, door.x, door.y, door.width, door.height);

      // draw player (flip when dir = -1)
      ctx.save();
      if (playerRef.current.dir === -1) {
        ctx.translate(p.x + 32, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(characterImg, p.frame * 32, 0, 32, 48,  -p.x, p.y, 32, 48);
      } else {
        ctx.drawImage(characterImg, p.frame * 32, 0, 32, 48, p.x, p.y, 32, 48);
      }
      ctx.restore();

      // simple world bounds
      if (p.x < 20) p.x = 20;
      if (p.y < 50) p.y = 50;
      if (p.x > canvas.width - 60) p.x = canvas.width - 60;
      if (p.y > 240) p.y = 240;

      // if door opened and near, trigger onEnter (simulate entering)
      if (doorOpen && nearDoor) {
        // small delay so the open animation is visible
        setTimeout(() => onEnter?.(), 600);
      }

      animationId = requestAnimationFrame(loop);
    };

    loop();
    return () => cancelAnimationFrame(animationId);
  }, [onEnter, doorOpen]);

  return (
    <canvas
      ref={canvasRef}
      width={900}
      height={360}
      style={{ borderRadius: 12, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
    />
  );
}
