import React, { useState, useEffect, useRef } from 'react';
import Bubble from './components/Bubble';
import { BUBBLES_DATA } from './constants';

// Declare Matter globally since it's from a script tag
declare var Matter: any;

interface BubbleState {
  id: number;
  x: number;
  y: number;
  angle: number;
  width: number;
  height: number;
}

const App: React.FC = () => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [bubbleStates, setBubbleStates] = useState<BubbleState[]>([]);
  const bodiesRef = useRef<{ body: any; width: number; height: number; }[]>([]);

  useEffect(() => {
    if (!sceneRef.current) return;

    const { clientWidth: width, clientHeight: height } = sceneRef.current;
    
    const { 
        Engine, World, Bodies, Runner, Mouse, Events, Composite, Vector, Body 
    } = Matter;

    const engine = Engine.create({
        gravity: { y: 4 }
    });
    const world = engine.world;

    const runner = Runner.create();
    Runner.run(runner, engine);

    // Add walls
    const wallOptions = { isStatic: true, render: { visible: false } };
    World.add(world, [
      Bodies.rectangle(width / 2, height + 40, width, 100, wallOptions), // floor
      Bodies.rectangle(width / 2, -40, width, 100, wallOptions), // ceiling
      Bodies.rectangle(-40, height / 2, 100, height, wallOptions), // left wall
      Bodies.rectangle(width + 40, height / 2, 100, height, wallOptions) // right wall
    ]);

    const parseUnit = (value: string, dimension: number) => {
        if (value.endsWith('vw')) {
            return (parseFloat(value) / 100) * window.innerWidth;
        }
        if (value.endsWith('%')) {
            return (parseFloat(value) / 100) * dimension;
        }
        return parseFloat(value);
    };

    bodiesRef.current = BUBBLES_DATA.map(data => {
      const bubbleWidth = parseUnit(data.width, width);
      const bubbleHeight = parseUnit(data.height, height);
      const x = parseUnit(data.left, width) + bubbleWidth / 2;
      const y = parseUnit(data.top, height) + bubbleHeight / 2;
      const body = Bodies.rectangle(x, y, bubbleWidth, bubbleHeight, {
        angle: (data.rotation * Math.PI) / 180,
        frictionAir: 0.04,
        restitution: 0.6,
        density: 0.001,
        chamfer: { radius: Math.min(bubbleWidth, bubbleHeight) * 0.45 },
      });
      body.bubbleId = data.id; // Link body to data
      return { body, width: bubbleWidth, height: bubbleHeight };
    });

    World.add(world, bodiesRef.current.map(b => b.body));
    
    // Add mouse move interaction
    const mouse = Mouse.create(sceneRef.current);

    Events.on(engine, 'beforeUpdate', () => {
        if (!mouse.position.x) {
            return;
        }

        const bodies = Composite.allBodies(world);
        const interactionRadius = 150; // pixels
        const forceMagnitude = 0.05;

        for (let i = 0; i < bodies.length; i++) {
            const body = bodies[i];
            if (body.isStatic) {
                continue;
            }

            const distanceVector = Vector.sub(body.position, mouse.position);
            const distance = Vector.magnitude(distanceVector);

            if (distance < interactionRadius) {
                // Apply a force that pushes the body away from the mouse
                const force = Vector.normalise(distanceVector);
                Body.applyForce(body, body.position, {
                    x: force.x * forceMagnitude * body.mass,
                    y: force.y * forceMagnitude * body.mass
                });
            }
        }
    });

    // Animation loop
    let animationFrameId: number;
    const update = () => {
      setBubbleStates(
        bodiesRef.current.map(({ body, width, height }) => ({
          id: body.bubbleId,
          x: body.position.x,
          y: body.position.y,
          angle: body.angle,
          width: width,
          height: height,
        }))
      );
      animationFrameId = requestAnimationFrame(update);
    };
    update();

    return () => {
      cancelAnimationFrame(animationFrameId);
      Runner.stop(runner);
      World.clear(world, false);
      Engine.clear(engine);
    };
  }, []);

  const bubblesWithData = bubbleStates.map(state => {
      const data = BUBBLES_DATA.find(d => d.id === state.id);
      return { ...state, data: data! };
  })

  return (
    <main ref={sceneRef} className="relative w-screen h-screen overflow-hidden bg-[#4f009d] cursor-default">
      <header className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center justify-center w-full max-w-3xl text-white px-4">
        <h1 className="text-4xl md:text-5xl font-bold mb-2 text-center">
          The place to be and find talent in Bulgaria
        </h1>
        <p className="text-lg md:text-xl mb-8 text-center">
          The N1 job board for IT work in Bulgaria and beyond
        </p>

        <div className="relative w-full max-w-2xl bg-white rounded-full shadow-lg flex items-center pr-2">
          <input
            type="text"
            placeholder="Search for jobs, companies, or keywords..."
            className="w-full py-3 pl-6 pr-24 text-gray-700 bg-transparent rounded-full focus:outline-none"
            aria-label="Search"
          />
          <button className="bg-[#4f009d] text-white font-semibold py-2 px-6 rounded-full hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-opacity-75 transition-colors duration-300">
            Search
          </button>
        </div>

        <nav className="mt-8" aria-label="Job categories">
          <ul className="flex flex-wrap justify-center items-center gap-x-6 md:gap-x-10 gap-y-2 text-md">
            <li><a href="#" className="hover:underline">Role</a></li>
            <li><a href="#" className="hover:underline">Seniority</a></li>
            <li><a href="#" className="hover:underline">Location</a></li>
            <li><a href="#" className="hover:underline">Availability</a></li>
            <li><a href="#" className="hover:underline">Salary</a></li>
            <li><a href="#" className="hover:underline">Category</a></li>
          </ul>
        </nav>
      </header>
      
      {bubblesWithData.map((bubble) => (
        <Bubble
          key={bubble.id}
          data={bubble.data}
          x={bubble.x}
          y={bubble.y}
          angle={bubble.angle}
          width={bubble.width}
          height={bubble.height}
        />
      ))}
    </main>
  );
};

export default App;