// ---- SETTINGS: tweak these to taste ----
const MAX_ROTATE_Y = 10;   // degrees, left/right head turn
const MAX_ROTATE_X = 6;    // degrees, up/down tilt
const MAX_SHIFT = 12;      // pixels the whole image drifts toward the cursor
const PUPIL_TRAVEL = 0.5;  // how far pupils move, in percent of image width

const HEAD_SMOOTHING = 0.07; // lower = slower and calmer
const EYE_SMOOTHING = 0.16;  // pupils react faster than the head

const BREATH_PX = 3;        // tiny idle float so it feels alive
const BREATH_SPEED = 1.1;

// ---- Elements ----
const character = document.getElementById('character');
const pupils = [document.getElementById('pupilL'), document.getElementById('pupilR')];

// ---- Cursor tracking ----
const target = { x: 0, y: 0 }; // -1 to 1
const head = { x: 0, y: 0 };
const eyes = { x: 0, y: 0 };

window.addEventListener('pointermove', (e) => {
  target.x = (e.clientX / window.innerWidth) * 2 - 1;
  target.y = (e.clientY / window.innerHeight) * 2 - 1;
});

// Look straight ahead when the cursor leaves the page
document.addEventListener('pointerleave', () => { target.x = 0; target.y = 0; });
window.addEventListener('blur', () => { target.x = 0; target.y = 0; });

// ---- Animation loop ----
function animate(time) {
  const t = time / 1000;

  head.x += (target.x - head.x) * HEAD_SMOOTHING;
  head.y += (target.y - head.y) * HEAD_SMOOTHING;
  eyes.x += (target.x - eyes.x) * EYE_SMOOTHING;
  eyes.y += (target.y - eyes.y) * EYE_SMOOTHING;

  const rotY = head.x * MAX_ROTATE_Y;
  const rotX = -head.y * MAX_ROTATE_X;
  const shiftX = head.x * MAX_SHIFT;
  const shiftY = head.y * MAX_SHIFT * 0.6 + Math.sin(t * BREATH_SPEED) * BREATH_PX;

  character.style.transform =
    `translate3d(${shiftX}px, ${shiftY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;

  pupils.forEach((p) => {
    if (p) {
      p.style.transform =
        `translate(${eyes.x * PUPIL_TRAVEL * 10}px, ${eyes.y * PUPIL_TRAVEL * 10}px)`;
    }
  });

  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
