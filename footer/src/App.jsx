import React, { useEffect, useRef } from 'react';

const InteractiveFooter = () => {
  const canvasRef = useRef(null);
  const shapesRef = useRef([]);
  const mouseRef = useRef({ x: -1000, y: -1000, isDown: false });
  const draggedShapeRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Create shapes
    const createShapes = () => {
      const shapes = [
        { type: 'circle', color: '#FF6B35', size: 160 },
        { type: 'square', color: '#FFD54F', size: 130 },
        { type: 'triangle', color: '#E53935', size: 150 },
        { type: 'hexagon', color: '#66BB6A', size: 140 },
      ];

      const numShapes = 4;
      shapesRef.current = [];

      // Create shapes with random positions
      const usedPositions = [];

      for (let i = 0; i < numShapes; i++) {
        const shape = shapes[i % shapes.length];

        // Find a random position that doesn't overlap with existing shapes
        let startX, startY, attempts = 0;
        let validPosition = false;

        while (!validPosition && attempts < 50) {
          // Random X position with some margin from edges
          startX = shape.size + Math.random() * (canvas.width - shape.size * 2);

          // Random Y position in the lower half of canvas
          startY = canvas.height * 0.3 + Math.random() * (canvas.height * 0.4);

          // Check if this position overlaps with existing shapes
          validPosition = true;
          for (let pos of usedPositions) {
            const dx = startX - pos.x;
            const dy = startY - pos.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const minDistance = (shape.size + pos.size) / 2 + 50;

            if (distance < minDistance) {
              validPosition = false;
              break;
            }
          }
          attempts++;
        }

        // Fallback if no valid position found
        if (!validPosition) {
          startX = (canvas.width / (numShapes + 1)) * (i + 1);
          startY = canvas.height - shape.size - 30;
        }

        usedPositions.push({ x: startX, y: startY, size: shape.size });

        shapesRef.current.push({
          x: startX,
          y: startY,
          targetX: startX,
          targetY: startY,
          vx: 0,
          vy: 0,
          floatOffset: Math.random() * Math.PI * 2,
          floatSpeed: 0.008 + Math.random() * 0.004,
          floatAmplitude: 10,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: 0,
          isDragging: false,
          isFloating: true,
          isSettling: false,
          restY: startY,
          ...shape,
          baseSize: shape.size,
        });
      }
    };
    createShapes();

    // Draw shapes
    const drawShape = (shape) => {
      ctx.save();
      ctx.translate(shape.x, shape.y);
      ctx.rotate(shape.rotation);

      // Add subtle shadow
      ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
      ctx.shadowBlur = 15;
      ctx.shadowOffsetY = 5;

      ctx.fillStyle = shape.color;
      ctx.strokeStyle = shape.color;
      ctx.lineWidth = 3;

      switch (shape.type) {
        case 'circle':
          ctx.beginPath();
          ctx.arc(0, 0, shape.size / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          break;

        case 'square':
          ctx.fillRect(-shape.size / 2, -shape.size / 2, shape.size, shape.size);
          ctx.strokeRect(-shape.size / 2, -shape.size / 2, shape.size, shape.size);
          break;

        case 'triangle':
          ctx.beginPath();
          ctx.moveTo(0, -shape.size / 2);
          ctx.lineTo(shape.size / 2, shape.size / 2);
          ctx.lineTo(-shape.size / 2, shape.size / 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;

        case 'hexagon':
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i;
            const x = Math.cos(angle) * shape.size / 2;
            const y = Math.sin(angle) * shape.size / 2;
            if (i === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;
      }

      ctx.restore();
    };

    // Animation loop
    const animate = (time) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      shapesRef.current.forEach((shape, index) => {
        // Floating animation when at rest
        if (shape.isFloating && !shape.isDragging && !shape.isSettling) {
          const floatY = Math.sin(time * shape.floatSpeed + shape.floatOffset) * shape.floatAmplitude;
          shape.targetY = shape.restY + floatY;
          shape.rotation = Math.sin(time * shape.floatSpeed * 0.7 + shape.floatOffset) * 0.04;
        }

        // Dragging
        if (shape.isDragging) {
          shape.x = mouseRef.current.x;
          shape.y = mouseRef.current.y;
          shape.isFloating = false;
        }

        // Settling physics after drop
        if (shape.isSettling) {
          // Apply gravity
          shape.vy += 0.25;

          // Update position
          shape.x += shape.vx;
          shape.y += shape.vy;

          // Check collision with other shapes FIRST (before ground)
          let hasCollision = false;
          let collidingShapes = [];

          shapesRef.current.forEach((other, otherIndex) => {
            if (index !== otherIndex && !other.isDragging) {
              const dx = other.x - shape.x;
              const dy = other.y - shape.y;
              const distance = Math.sqrt(dx * dx + dy * dy);
              const minDistance = (shape.size + other.size) / 2 + 5;

              if (distance < minDistance) {
                hasCollision = true;
                collidingShapes.push({ other, dx, dy, distance, minDistance, index: otherIndex });
              }
            }
          });

          // Handle collisions
          if (hasCollision) {
            // Check if falling between two shapes (check for shapes on left and right)
            const shapesBelow = collidingShapes.filter(c => c.other.y > shape.y - 20);

            if (shapesBelow.length >= 2) {
              // Sort by x position to find left and right
              shapesBelow.sort((a, b) => a.other.x - b.other.x);

              // Check if there are shapes on both sides
              const leftShape = shapesBelow.find(c => c.other.x < shape.x);
              const rightShape = shapesBelow.find(c => c.other.x > shape.x);

              if (leftShape && rightShape) {
                // Calculate the gap between the two shapes
                const gapBetween = rightShape.other.x - leftShape.other.x;
                const requiredGap = (leftShape.other.size + rightShape.other.size) / 2 + shape.size + 20;

                // If gap is too small, push the shapes apart
                if (gapBetween < requiredGap) {
                  const pushAmount = (requiredGap - gapBetween) / 2;

                  // Push left shape left
                  if (!leftShape.other.isDragging && leftShape.other.isFloating) {
                    leftShape.other.x -= pushAmount * 0.05;
                    leftShape.other.restX = leftShape.other.x;
                  }

                  // Push right shape right
                  if (!rightShape.other.isDragging && rightShape.other.isFloating) {
                    rightShape.other.x += pushAmount * 0.05;
                    rightShape.other.restX = rightShape.other.x;
                  }
                }
              }
            }

            // Apply collision responses
            collidingShapes.forEach(({ other, dx, dy, minDistance }) => {
              // Calculate collision response
              const angle = Math.atan2(dy, dx);
              const overlap = minDistance - Math.sqrt(dx * dx + dy * dy);

              // Push apart
              shape.x -= Math.cos(angle) * overlap * 0.5;
              shape.y -= Math.sin(angle) * overlap * 0.5;

              // Bounce velocity
              const normalX = Math.cos(angle);
              const normalY = Math.sin(angle);
              const relativeVelX = shape.vx;
              const relativeVelY = shape.vy;
              const dotProduct = relativeVelX * normalX + relativeVelY * normalY;

              shape.vx -= normalX * dotProduct * 1.5;
              shape.vy -= normalY * dotProduct * 1.5;

              // If collision from above and moving down slowly, rest on top
              if (shape.y < other.y && Math.abs(shape.vy) < 2 && Math.abs(shape.vx) < 1) {
                shape.y = other.y - minDistance;
                shape.vy = 0;
                shape.vx *= 0.7;
                shape.isSettling = false;
                shape.isFloating = true;
                shape.restY = shape.y;
                shape.rotationSpeed = 0;
              }
            });
          }

          // Calculate ground level (bottom of canvas minus shape size)
          const groundY = canvas.height - shape.size / 2 - 30;

          // Check collision with ground only if no shape collision
          if (shape.y >= groundY && !hasCollision) {
            shape.y = groundY;
            shape.vy *= -0.4; // Bounce with damping
            shape.vx *= 0.85; // Friction
            shape.rotationSpeed *= 0.9;

            // Stop settling if velocity is very low
            if (Math.abs(shape.vy) < 0.5 && Math.abs(shape.vx) < 0.3) {
              shape.vy = 0;
              shape.vx = 0;
              shape.isSettling = false;
              shape.isFloating = true;
              shape.restY = shape.y;
              shape.rotationSpeed = 0;
            }
          }

          // Keep within canvas bounds
          if (shape.x < shape.size / 2) {
            shape.x = shape.size / 2;
            shape.vx *= -0.5;
          }
          if (shape.x > canvas.width - shape.size / 2) {
            shape.x = canvas.width - shape.size / 2;
            shape.vx *= -0.5;
          }

          // Top boundary
          if (shape.y < shape.size / 2) {
            shape.y = shape.size / 2;
            shape.vy *= -0.5;
          }

          // Update rotation
          shape.rotation += shape.rotationSpeed;
          shape.rotationSpeed *= 0.98;

          // Air resistance
          shape.vx *= 0.98;
          shape.vy *= 0.99;
        }

        // Smooth easing to target (for floating)
        if (!shape.isDragging && !shape.isSettling) {
          shape.y += (shape.targetY - shape.y) * 0.06;
        }

        drawShape(shape);
      });

      animationRef.current = requestAnimationFrame(animate);
    };
    animate(0);

    // Mouse down handler
    const handleMouseDown = (e) => {
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      mouseRef.current = { x: mouseX, y: mouseY, isDown: true };

      // Check if clicking on a shape
      for (let i = shapesRef.current.length - 1; i >= 0; i--) {
        const shape = shapesRef.current[i];
        const dx = mouseX - shape.x;
        const dy = mouseY - shape.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < shape.size / 2) {
          shape.isDragging = true;
          shape.isFloating = false;
          shape.isSettling = false;
          draggedShapeRef.current = shape;
          canvas.style.cursor = 'grabbing';
          break;
        }
      }
    };

    // Mouse move handler
    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = e.clientX - rect.left;
      mouseRef.current.y = e.clientY - rect.top;

      if (!mouseRef.current.isDown) {
        // Check hover for cursor change
        let isHovering = false;
        for (let shape of shapesRef.current) {
          const dx = mouseRef.current.x - shape.x;
          const dy = mouseRef.current.y - shape.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < shape.size / 2) {
            isHovering = true;
            break;
          }
        }
        canvas.style.cursor = isHovering ? 'grab' : 'default';
      }
    };

    // Mouse up handler
    const handleMouseUp = () => {
      if (draggedShapeRef.current) {
        const shape = draggedShapeRef.current;
        shape.isDragging = false;
        shape.isSettling = true;

        // Add some initial velocity based on mouse movement
        shape.vx = (Math.random() - 0.5) * 2;
        shape.vy = 0;
        shape.rotationSpeed = (Math.random() - 0.5) * 0.03;

        draggedShapeRef.current = null;
        canvas.style.cursor = 'default';
      }
      mouseRef.current.isDown = false;
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('mouseleave', handleMouseUp);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('mouseleave', handleMouseUp);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const styles = {
    container: {
      width: '100%',
      background: 'linear-gradient(to bottom, #f0fdf4, #dcfce7)',
    },
    canvasWrapper: {
      position: 'relative',
      width: '100%',
      height: '384px',
    },
    canvas: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      touchAction: 'none',
    },
    footer: {
      position: 'relative',
      zIndex: 10,
      background: '#166534',
      color: 'white',
      padding: '48px 24px',
    },
    footerContent: {
      maxWidth: '1152px',
      margin: '0 auto',
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '32px',
    },
    footerSection: {
      marginBottom: '16px',
    },
    footerTitle: {
      fontWeight: 'bold',
      fontSize: '18px',
      marginBottom: '16px',
    },
    footerText: {
      color: '#bbf7d0',
      fontSize: '14px',
      lineHeight: '1.6',
    },
    footerList: {
      listStyle: 'none',
      padding: 0,
      margin: 0,
    },
    footerListItem: {
      color: '#bbf7d0',
      fontSize: '14px',
      marginBottom: '8px',
    },
    socialIcons: {
      display: 'flex',
      gap: '16px',
    },
    socialIcon: {
      width: '40px',
      height: '40px',
      background: '#15803d',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      fontSize: '20px',
      transition: 'background 0.3s',
    },
    footerBottom: {
      maxWidth: '1152px',
      margin: '0 auto',
      marginTop: '32px',
      paddingTop: '32px',
      borderTop: '1px solid #15803d',
      textAlign: 'center',
      color: '#bbf7d0',
      fontSize: '14px',
    },
  };

  return (
    <>
    <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <div style={styles.footerSection}>
            <h3 style={styles.footerTitle}>About Us</h3>
            <p style={styles.footerText}>
              Leading provider of fresh, quality vegetables for healthy living.
            </p>
          </div>
          
          <div style={styles.footerSection}>
            <h3 style={styles.footerTitle}>Products</h3>
            <ul style={styles.footerList}>
              <li style={styles.footerListItem}>Frozen Vegetables</li>
              <li style={styles.footerListItem}>Canned Vegetables</li>
              <li style={styles.footerListItem}>Fresh Produce</li>
              <li style={styles.footerListItem}>Organic Options</li>
            </ul>
          </div>
          
          <div style={styles.footerSection}>
            <h3 style={styles.footerTitle}>Contact</h3>
            <ul style={styles.footerList}>
              <li style={styles.footerListItem}>Email: info@example.com</li>
              <li style={styles.footerListItem}>Phone: (555) 123-4567</li>
              <li style={styles.footerListItem}>Address: 123 Farm Road</li>
            </ul>
          </div>
          
          <div style={styles.footerSection}>
            <h3 style={styles.footerTitle}>Follow Us</h3>
            <div style={styles.socialIcons}>
              <div style={styles.socialIcon}>
                <span>f</span>
              </div>
              <div style={styles.socialIcon}>
                <span>in</span>
              </div>
              <div style={styles.socialIcon}>
                <span>@</span>
              </div>
            </div>
          </div>
        </div>
        
        <div style={styles.footerBottom}>
          <p>&copy; 2025 Vegetable Co. All rights reserved.</p>
        </div>
      </footer>
      
      <div style={styles.container}>
      <div style={styles.canvasWrapper}>
        <canvas ref={canvasRef} style={styles.canvas} />
      </div>

    </div>
    </>
  );
};

export default InteractiveFooter;