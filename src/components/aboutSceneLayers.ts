import backdrop from '../assets/about/backdrop.webp';
import panelImage from '../assets/about/panel.webp';
import podiumImage from '../assets/about/podium.webp';
import robotImage from '../assets/about/robot.webp';
import targetImage from '../assets/about/target.webp';
import sparkleImage from '../assets/about/sparkle.webp';
import brainImage from '../assets/about/brain.webp';
import dataImage from '../assets/about/data.webp';
import barsImage from '../assets/about/bars.webp';
import donutImage from '../assets/about/donut.webp';
import adviceImage from '../assets/about/advice.webp';
import doneImage from '../assets/about/done.webp';

// Cut out of the About illustration by about_layers.py: positions are percentages of the whole
// 1717x916 picture, and z is how far each layer floats towards the viewer.
export { backdrop };
export const SCENE_RATIO = 1717 / 916;
export const layers = [
    { name: 'panel', src: panelImage, x: 62.784, y: 17.904, w: 22.539, h: 60.153, z: -90 },
    { name: 'podium', src: podiumImage, x: 58.707, y: 72.271, w: 25.568, h: 18.231, z: -40 },
    { name: 'robot', src: robotImage, x: 60.92, y: 40.611, w: 21.142, h: 38.974, z: 60 },
    { name: 'target', src: targetImage, x: 60.105, y: 9.825, w: 8.212, h: 15.393, z: 120 },
    { name: 'sparkle', src: sparkleImage, x: 52.883, y: 25.764, w: 7.979, h: 15.611, z: 170 },
    { name: 'brain', src: brainImage, x: 53.582, y: 42.358, w: 10.542, h: 21.725, z: 100 },
    { name: 'data', src: dataImage, x: 51.951, y: 62.009, w: 8.794, h: 17.14, z: 140 },
    { name: 'bars', src: barsImage, x: 87.362, y: 13.974, w: 7.863, h: 16.266, z: 110 },
    { name: 'donut', src: donutImage, x: 83.751, y: 28.166, w: 15.9, h: 23.472, z: 70 },
    { name: 'advice', src: adviceImage, x: 80.373, y: 48.908, w: 19.278, h: 27.838, z: 95 },
    { name: 'done', src: doneImage, x: 87.478, y: 72.707, w: 9.377, h: 18.231, z: 150 },
];
