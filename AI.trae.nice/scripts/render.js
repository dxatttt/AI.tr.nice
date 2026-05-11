const VideoRenderer = require('./renderer');
const path = require('path');

const config = {
  images: process.argv.slice(2) || [],
  audios: [],
  texts: ['测试视频'],
  outputPath: path.join(__dirname, '../output'),
  format: 'vertical',
  duration: 15,
  addSubtitle: true,
  addTransition: true,
  autoColor: true
};

if (config.images.length === 0) {
  console.log('请提供图片路径作为参数');
  process.exit(1);
}

const renderer = new VideoRenderer(config);
renderer.renderAll().then(result => {
  console.log(`生成完成: ${result.successCount} 成功, ${result.failCount} 失败`);
});