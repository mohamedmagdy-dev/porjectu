// Styles
import "./style.css";

// Utils
import resizeRendererToDisplaySize from "./utils/responsive.js";

// Lib
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import Gui from "lil-gui";
import gsap from "gsap";

import { createCharacter } from "./characters/character.js";

// --------------------------------------------------
const canvas = document.querySelector("#scene");
const scene = new THREE.Scene();
// const gui = new Gui();

// Characters
const mego = createCharacter({
  facePath: "/faces/mego.png",
  x: 0,
  bodyColor: "#1e293b",
  armColor: "#334155",
  legColor: "#0f172a",
  tieColor: "#dc2626",
  tieKnotColor: "#b91c1c",
});

const sobhy = createCharacter({
  facePath: "/faces/Sohby.png",
  x: 3,
  isSpongebob: true,
});

const taher = createCharacter({
  facePath: "/faces/taher.png",
  x: -3,
  bodyColor: "#7f1d1d",
  armColor: "#991b1b",
  legColor: "#18181b",
  tieColor: "#e2e8f0",
  tieKnotColor: "#cbd5e1",
});

const yasser = createCharacter({
  facePath: "/faces/yasser.png",
  x: 6,
  bodyColor: "#0f766e",
  armColor: "#115e59",
  legColor: "#1e293b",
  tieColor: "#f59e0b",
  tieKnotColor: "#d97706",
});

mego.group.position.set(0, 14, 0);
sobhy.group.position.set(3, 14, 0);
taher.group.position.set(-3, 14, 0);
yasser.group.position.set(6, 14, 0);

scene.add(mego.group, sobhy.group, taher.group, yasser.group);

// ------------------------- Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 1);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
directionalLight.position.set(5, 10, 7);
scene.add(directionalLight);

// ------------------------- Camera
const camera = new THREE.PerspectiveCamera(
  45,
  canvas.clientWidth / canvas.clientHeight,
  0.1,
  2000,
);

camera.position.set(1.7, 15, 15);

scene.add(camera);

// ------------------------- Renderer
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });

// ------------------------- Animation
const tl = gsap.timeline();

tl.from(camera.position, {
  duration: 2,
  z: 68,
});

tl.add(mego.handUp());
tl.add(taher.handUp());
tl.add(yasser.handUp());
tl.add(sobhy.handUp());

tl.add([
  mego.rotate180(),
  taher.rotate180(),
  yasser.rotate180(),
  sobhy.rotate180(),
]);

tl.add([mego.run(), taher.run(), yasser.run(), sobhy.run()]);
tl.to(
  [mego.group.position, yasser.group.position],
  {
    z: -50,
    duration: 5,
  },
  "<",
);

tl.to(
  [taher.group.position, sobhy.group.position],
  {
    z: -50,
    duration: 5,
  },
  "<10%",
);

tl.add([
  mego.rotate180(),
  taher.rotate180(),
  yasser.rotate180(),
  sobhy.rotate180(),
]);
tl.add([mego.run(), taher.run(), yasser.run(), sobhy.run()]);
tl.to(
  [
    mego.group.position,
    yasser.group.position,
    taher.group.position,
    sobhy.group.position,
  ],
  {
    z: 0,
    duration: 5,
  },
  "<",
);

// ------------------------- Controls Buttons
const characters = [mego, sobhy, taher, yasser];

document.querySelector("#btn-head").addEventListener("click", () => {
  characters.forEach((char) => char.headMove());
});

document.querySelector("#btn-hands-up").addEventListener("click", () => {
  characters.forEach((char) => char.handUp());
});

document.querySelector("#btn-hands-down").addEventListener("click", () => {
  characters.forEach((char) => char.handDown());
});

document.querySelector("#btn-elbows").addEventListener("click", () => {
  characters.forEach((char) => char.bendElbows());
});

document.querySelector("#btn-reset").addEventListener("click", () => {
  tl.pause();
  characters.forEach((char) => {
    char.reset();
    gsap.to(char.group.position, { z: 0, duration: 0.6 });
  });
});

// ------------------------- Animation
const animation = () => {
  if (resizeRendererToDisplaySize(renderer)) {
    const canvas = renderer.domElement;
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
  }
  renderer.render(scene, camera);
  window.requestAnimationFrame(animation);
};

animation();
