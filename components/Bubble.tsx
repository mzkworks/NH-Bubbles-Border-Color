import React from 'react';
import { BubbleData } from '../types';

interface BubbleProps {
  data: BubbleData;
  x: number;
  y: number;
  angle: number; // in radians
  width: number; // in pixels
  height: number; // in pixels
}

const Bubble: React.FC<BubbleProps> = ({ data, x, y, angle, width, height }) => {
  const { color, fontSize, text } = data;
  
  // Matter.js position is the center of the body. We translate to the top-left corner
  // for absolute positioning and apply the rotation.
  const transform = `translate(${x - width / 2}px, ${y - height / 2}px) rotate(${angle}rad)`;

  const bubbleStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: `${width}px`,
    height: `${height}px`,
    transform: transform,
    borderColor: color,
    color: color,
    backgroundColor: 'transparent',
  };

  return (
    <div
      style={bubbleStyle}
      className={`flex items-center justify-center rounded-full font-semibold select-none ${fontSize} border`}
    >
      <span>{text}</span>
    </div>
  );
};

export default Bubble;