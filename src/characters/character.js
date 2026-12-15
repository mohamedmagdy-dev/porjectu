import * as THREE from "three";
import gsap from "gsap";

const textureLoader = new THREE.TextureLoader();

export function createCharacter({
  facePath,
  x = 0,
  bodyColor = "#1e293b",
  armColor = "#334155",
  legColor = "#0f172a",
  tieColor = "#dc2626",
  tieKnotColor = "#b91c1c",
  isSpongebob = false,
  offsetX = 0.25,
}) {
  const faceTexture = textureLoader.load(facePath);
  faceTexture.colorSpace = THREE.SRGBColorSpace;
  faceTexture.offset.set(offsetX, 0);
  faceTexture.wrapS = THREE.RepeatWrapping;

  const characterGroup = new THREE.Group();

  // ------------------------- Head
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.8, 32, 32),
    new THREE.MeshStandardMaterial({ map: faceTexture }),
  );
  head.position.y = 0.2;
  characterGroup.add(head);

  // ------------------------- Body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 2, 1.5),
    new THREE.MeshBasicMaterial({ color: isSpongebob ? "#f8fafc" : bodyColor }),
  );
  body.position.y = -1.5;
  characterGroup.add(body);

  // ------------------------- SpongeBob Pants & Belt (optional)
  if (isSpongebob) {
    const pants = new THREE.Mesh(
      new THREE.BoxGeometry(1.54, 0.9, 1.54),
      new THREE.MeshBasicMaterial({ color: "#8b5a2b" }),
    );
    pants.position.y = -2.06;
    characterGroup.add(pants);

    const belt = new THREE.Mesh(
      new THREE.BoxGeometry(1.57, 0.14, 1.57),
      new THREE.MeshBasicMaterial({ color: "#111827" }),
    );
    belt.position.y = -1.65;
    characterGroup.add(belt);
  }

  // ------------------------- Tie
  const tieGroup = new THREE.Group();

  const tieKnot = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.2, 0.08),
    new THREE.MeshBasicMaterial({ color: tieKnotColor }),
  );
  tieKnot.position.y = -0.65;
  tieKnot.position.z = 0.77;
  tieGroup.add(tieKnot);

  const tieBodyHeight = isSpongebob ? 0.65 : 1.0;
  const tieBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, tieBodyHeight, 0.06),
    new THREE.MeshBasicMaterial({ color: tieColor }),
  );
  tieBody.position.y = isSpongebob ? -1.08 : -1.25;
  tieBody.position.z = 0.76;
  tieGroup.add(tieBody);

  const tieTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.13, 0.25, 4),
    new THREE.MeshBasicMaterial({ color: tieColor }),
  );
  tieTip.position.y = isSpongebob ? -1.52 : -1.87;
  tieTip.position.z = 0.76;
  tieTip.rotation.z = Math.PI;
  tieTip.rotation.y = Math.PI / 4;
  tieGroup.add(tieTip);

  characterGroup.add(tieGroup);

  // ------------------------- Arms (2 Parts: Upper Arm + Forearm / Elbow)
  const upperArmGeometry = new THREE.BoxGeometry(0.4, 0.85, 0.4);
  upperArmGeometry.translate(0, -0.425, 0);

  const forearmGeometry = new THREE.BoxGeometry(0.36, 0.85, 0.36);
  forearmGeometry.translate(0, -0.425, 0);

  const resolvedArmColor = isSpongebob ? "#f8fafc" : armColor;
  const armMaterial = new THREE.MeshBasicMaterial({ color: resolvedArmColor });

  // Right Arm
  const rightArm = new THREE.Group();
  rightArm.position.set(0.95, -0.5, 0);

  const rightUpperArm = new THREE.Mesh(upperArmGeometry, armMaterial);
  rightArm.add(rightUpperArm);

  const rightForearm = new THREE.Mesh(forearmGeometry, armMaterial);
  rightForearm.position.y = -0.85;
  rightArm.add(rightForearm);

  characterGroup.add(rightArm);

  // Left Arm
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.95, -0.5, 0);

  const leftUpperArm = new THREE.Mesh(upperArmGeometry, armMaterial);
  leftArm.add(leftUpperArm);

  const leftForearm = new THREE.Mesh(forearmGeometry, armMaterial);
  leftForearm.position.y = -0.85;
  leftArm.add(leftForearm);

  characterGroup.add(leftArm);

  // ------------------------- Legs (Pivot at Hip)
  let rightLeg;
  let leftLeg;

  if (isSpongebob) {
    const createSpongebobLeg = (legX) => {
      const legGroup = new THREE.Group();
      legGroup.position.set(legX, -2.5, 0);

      const short = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.35, 0.46),
        new THREE.MeshBasicMaterial({ color: "#8b5a2b" }),
      );
      short.position.y = -0.15;
      legGroup.add(short);

      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 1.35, 0.28),
        new THREE.MeshBasicMaterial({ color: "#facc15" }),
      );
      leg.position.y = -0.85;
      legGroup.add(leg);

      const shoe = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.3, 0.55),
        new THREE.MeshBasicMaterial({ color: "#111827" }),
      );
      shoe.position.set(0, -1.55, 0.08);
      legGroup.add(shoe);

      characterGroup.add(legGroup);
      return legGroup;
    };

    rightLeg = createSpongebobLeg(-0.47);
    leftLeg = createSpongebobLeg(0.47);
  } else {
    const legGeometry = new THREE.BoxGeometry(0.4, 1.7, 0.4);
    legGeometry.translate(0, -0.85, 0);

    rightLeg = new THREE.Mesh(
      legGeometry,
      new THREE.MeshBasicMaterial({ color: legColor }),
    );
    rightLeg.position.set(-0.47, -2.5, 0);
    characterGroup.add(rightLeg);

    leftLeg = new THREE.Mesh(
      legGeometry,
      new THREE.MeshBasicMaterial({ color: legColor }),
    );
    leftLeg.position.set(0.47, -2.5, 0);
    characterGroup.add(leftLeg);
  }

  characterGroup.position.x = x;

  // ------------------------- Animations
  function handUp(duration = 1) {
    return gsap.to([leftArm.rotation, rightArm.rotation], {
      duration,
      x: -Math.PI,
    });
  }

  function handDown(duration = 1) {
    return gsap.to([leftArm.rotation, rightArm.rotation], {
      duration,
      x: 0,
    });
  }

  function rotate180(duration = 1) {
    return gsap.to(characterGroup.rotation, {
      duration,
      y: `+=${Math.PI}`,
    });
  }

  function run(cycles = 23, stepDuration = 0.2) {
    const runTl = gsap.timeline();

    // حركة الرجلين لقدام ولورا عكس بعض
    runTl.fromTo(
      rightLeg.rotation,
      { x: 0.6 },
      {
        x: -0.6,
        duration: stepDuration,
        yoyo: true,
        repeat: cycles,
        ease: "sine.inOut",
        immediateRender: false,
      },
      0,
    );
    runTl.fromTo(
      leftLeg.rotation,
      { x: -0.6 },
      {
        x: 0.6,
        duration: stepDuration,
        yoyo: true,
        repeat: cycles,
        ease: "sine.inOut",
        immediateRender: false,
      },
      0,
    );

    // حركة الدراعين لقدام ولورا وهما مرفوعين لفوق
    runTl.fromTo(
      rightArm.rotation,
      { x: -Math.PI - 0.35 },
      {
        x: -Math.PI + 0.35,
        duration: stepDuration,
        yoyo: true,
        repeat: cycles,
        ease: "sine.inOut",
        immediateRender: false,
      },
      0,
    );
    runTl.fromTo(
      leftArm.rotation,
      { x: -Math.PI + 0.35 },
      {
        x: -Math.PI - 0.35,
        duration: stepDuration,
        yoyo: true,
        repeat: cycles,
        ease: "sine.inOut",
        immediateRender: false,
      },
      0,
    );

    // يرجع الرجلين لوضع الوقوف بعد ما يخلص الجري
    runTl.to([rightLeg.rotation, leftLeg.rotation], {
      x: 0,
      duration: 0.2,
    });

    return runTl;
  }

  function headMove(duration = 0.4) {
    const headTl = gsap.timeline();
    headTl
      .to(head.rotation, { y: 0.5, duration })
      .to(head.rotation, { y: -0.5, duration })
      .to(head.rotation, { y: 0, duration });
    return headTl;
  }

  function bendElbows(duration = 0.6) {
    return gsap.to([leftForearm.rotation, rightForearm.rotation], {
      duration,
      x: -Math.PI / 2,
    });
  }

  function reset(duration = 0.6) {
    return gsap.to(
      [
        head.rotation,
        leftArm.rotation,
        rightArm.rotation,
        leftForearm.rotation,
        rightForearm.rotation,
        leftLeg.rotation,
        rightLeg.rotation,
        characterGroup.rotation,
      ],
      {
        duration,
        x: 0,
        y: 0,
        z: 0,
      },
    );
  }

  return {
    group: characterGroup,
    handUp,
    handDown,
    headMove,
    bendElbows,
    rotate180,
    run,
    reset,
  };
}
