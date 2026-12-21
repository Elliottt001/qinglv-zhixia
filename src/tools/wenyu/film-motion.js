// Motion source: wenyu-05 film, not the older chapter apparition.
import * as THREE from 'three';
const clamp01 = value => THREE.MathUtils.clamp(value, 0, 1);

function ease(t, from, to) {
  const u = clamp01((t - from) / (to - from));
  return u * u * (3 - 2 * u);
}

// Two caudal strokes per burst, followed by a longer glide. A slight
// variation in the period keeps consecutive bursts from looking identical.
function cruiseDrive(t) {
  const cycle=.5+.5*Math.cos(2.28*t+.32*Math.sin(.83*t));
  return .08+.92*ease(cycle,.15,.82);
}

export const cuts = {
  far: {
    duration: 9, start: [2.45, -0.70],
    heading: t => -0.04 + 3.24 * ease(t, 3.35, 6.05),
    velocity: t => .82 + .40 * cruiseDrive(t-.32) + .16 * ease(t, 3.55, 5.95),
    height: t => -.15 + .047 * Math.sin(t * 1.36),
    effort: t => cruiseDrive(t)
  },
  leap: {
    duration: 6.6, start: [2.6, -.24],
    heading: t => .07 + .26 * Math.sin(.71 * t - 1),
    velocity: t => .8 + .7 * (ease(t, .28, 2.35) - ease(t, 4.35, 5.85)),
    height: t => -.25 + 1.48 * Math.exp(-Math.pow((t - 3.31) / 1.12, 2)) -
      .16 * Math.exp(-Math.pow((t - 4.96) / .52, 2)),
    effort: t => .14 + .82 * (ease(t, .35, 1.55) - ease(t, 1.88, 2.96)) + .45 * (ease(t, 4.25, 4.8) - ease(t, 5.2, 6.1))
  },
  close: {
    duration: 8.2, start: [.90, -.23],
    heading: t => .80 - .94 * ease(t, .55, 3.95) + .19 * ease(t, 4.1, 6.0),
    velocity: t => .68 * (1 - ease(t, 1.15, 4.1)) + .035,
    height: t => .38 + .037 * Math.sin(t * 1.6),
    effort: t => .07 + .64 * (1 - ease(t, 1.9, 4.25))
  }
};
const samplesPerSecond = 120;
for (const cut of Object.values(cuts)) {
  cut.path = [cut.start];
  for (let i = 1; i <= Math.ceil(cut.duration * samplesPerSecond); i++) {
    const t = (i - .5) / samplesPerSecond;
    const heading = cut.heading(t);
    const step = cut.velocity(t) / samplesPerSecond;
    const [x, z] = cut.path[i - 1];
    cut.path.push([x - Math.cos(heading) * step, z + Math.sin(heading) * step]);
  }
}

function pointOnRiver(cut, t) {
  const u = t * samplesPerSecond;
  const a = Math.min(Math.floor(u), cut.path.length - 2);
  return cut.path[a].map((value, axis) => THREE.MathUtils.lerp(value, cut.path[a + 1][axis], u - a));
}

function derivative(fn,t){return (fn(t+.005)-fn(t-.005))*100;}
const head=new THREE.Vector3(),headOffset=new THREE.Vector3();
export function sampleFish(fish, shot, t, inspection=false) {
    const cut = cuts[shot];
    const turn = cut.heading(t);
    const turnRate = derivative(cut.heading, t);
    const speed = cut.effort(t);
    const fit = shot === 'close' ? ease(t, 4.65, 6.45) : 0;
    // Tick with a phase integral, so accelerating never reverses the tail wave.
    const beat = shot === 'leap' ? t + .50 * (t - 1.4 + Math.log(Math.cosh(t - 1.4))) -
      .50 * (t - 4.4 + Math.log(Math.cosh(t - 4.4))) : t;
    fish.update(t, {
      turn, turnRate, speed, beat, fit,
      driveAt: lag => cut.effort(t-lag),
      arch: shot === 'leap' ? .16*Math.sin((t-2.8)*2.25)*Math.exp(-((t-3.3)**2)/1.18) : 0,
      headingAt: secondsAgo => cut.heading(t - secondsAgo),
      showRing: false
    });
    if (inspection) {
      fish.group.position.set(0, 0, 0);
      fish.group.rotation.set(0, 0, 0);
      return;
    }
    const [x, z] = pointOnRiver(cut, t);
    head.set(x, cut.height(t), z);
    const pitch = shot === 'leap' ? -Math.atan2(derivative(cut.height, t), cut.velocity(t)) * .9 : -.04 * Math.cos(1.6 * t);
    const bank = shot === 'leap' ? -.40 * Math.exp(-Math.pow((t - 3.20) / .97, 2)) : 0;
    fish.group.rotation.set(bank - .09 * turnRate, 0, pitch);
    // The rig's nose follows its heading around the model origin. Match that animated
    // offset to the sampled head path, including the root pitch and roll.
    headOffset.set(-1.25 * Math.cos(turn) * fish.group.scale.x, 0, 1.25 * Math.sin(turn))
      .applyQuaternion(fish.group.quaternion);
    fish.group.position.copy(head).sub(headOffset);
  }
