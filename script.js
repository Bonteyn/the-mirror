const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 2.8;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.getElementById("globe-container").appendChild(renderer.domElement);

const loader = new THREE.TextureLoader();
const earthDay = loader.load("https://raw.githubusercontent.com/turban/webgl-earth/master/images/2_no_clouds_4k.jpg");
const earthNight = loader.load("https://raw.githubusercontent.com/turban/webgl-earth/master/images/dnb_land_ocean_ice.2012.3600x1800.jpg");
const cloudsTex = loader.load("https://raw.githubusercontent.com/turban/webgl-earth/master/images/fair_clouds_4k.png");

// геометрия
const sphere = new THREE.SphereGeometry(1, 128, 128);

// дневная сторона
const dayMaterial = new THREE.MeshPhongMaterial({ map: earthDay, shininess: 5 });
const earthDayMesh = new THREE.Mesh(sphere, dayMaterial);
earthDayMesh.rotation.y = Math.PI / 4;
scene.add(earthDayMesh);

// ночная сторона с огнями
const nightMaterial = new THREE.MeshPhongMaterial({
  map: earthNight,
  emissive: 0xffaa55,
  emissiveIntensity: 0.6,
  blending: THREE.AdditiveBlending
});
const earthNightMesh = new THREE.Mesh(sphere, nightMaterial);
earthNightMesh.rotation.y = Math.PI / 4;
scene.add(earthNightMesh);

// облака
const clouds = new THREE.Mesh(
  new THREE.SphereGeometry(1.01, 64, 64),
  new THREE.MeshLambertMaterial({ map: cloudsTex, transparent: true, opacity: 0.4 })
);
scene.add(clouds);

// атмосфера
const atmosphere = new THREE.Mesh(
  new THREE.SphereGeometry(1.08, 64, 64),
  new THREE.MeshBasicMaterial({ color: 0x55aaff, transparent: true, opacity: 0.12, side: THREE.BackSide })
);
scene.add(atmosphere);

// свет
const sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
scene.add(sunLight);
scene.add(new THREE.AmbientLight(0x202020));

function updateSunPosition() {
  const now = new Date();
  const h = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
  const a = (h / 24) * 2 * Math.PI;
  sunLight.position.set(Math.sin(a) * 5, 0, Math.cos(a) * 5);
}

// управление
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enableZoom = true;

// мерцание
let t = 0;
function updateCityLights() {
  t += 0.03;
  // лёгкое дыхание
  const flicker = 0.6 + Math.sin(t * 2.0) * 0.1 + (Math.random() - 0.5) * 0.02;
  nightMaterial.emissiveIntensity = Math.max(0.4, flicker);
}

// анимация
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  clouds.rotation.y += 0.0001;
  updateSunPosition();
  updateCityLights();
  renderer.render(scene, camera);
}
animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
