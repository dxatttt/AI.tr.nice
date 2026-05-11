const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class VideoRenderer {
  constructor(config) {
    this.config = config;
    this.logs = [];
    this.successCount = 0;
    this.failCount = 0;
  }

  log(message) {
    console.log(message);
    this.logs.push(message);
  }

  async renderAll() {
    const { images, texts, outputPath, format, duration } = this.config;
    
    this.log('=== 开始批量视频生成 ===');
    this.log(`图片素材: ${images.length} 个`);
    this.log(`文案数量: ${texts.length} 条`);
    this.log(`输出格式: ${format === 'vertical' ? '竖屏(9:16)' : '横屏(16:9)'}`);
    this.log(`视频时长: ${duration} 秒`);
    this.log(`输出目录: ${outputPath}`);

    await fs.ensureDir(outputPath);

    const totalVideos = Math.max(images.length, texts.length || 1);
    
    for (let i = 0; i < totalVideos; i++) {
      const imagePath = images[i % images.length];
      const text = texts[i] || `视频 ${i + 1}`;
      const outputFileName = `video_${String(i + 1).padStart(3, '0')}_${uuidv4().slice(0, 8)}.mp4`;
      const outputFilePath = path.join(outputPath, outputFileName);

      try {
        await this.renderVideo(imagePath, text, outputFilePath);
        this.successCount++;
        this.log(`✓ 生成成功: ${outputFileName}`);
      } catch (error) {
        this.failCount++;
        this.log(`✗ 生成失败: ${outputFileName} - ${error.message}`);
      }
    }

    this.log(`=== 批量生成完成 ===`);
    this.log(`成功: ${this.successCount} 个 | 失败: ${this.failCount} 个`);

    return {
      successCount: this.successCount,
      failCount: this.failCount,
      logs: this.logs
    };
  }

  async renderVideo(imagePath, text, outputFilePath) {
    return new Promise((resolve, reject) => {
      const { format, duration, addSubtitle, addTransition, autoColor } = this.config;
      
      const isVertical = format === 'vertical';
      const width = isVertical ? 1080 : 1920;
      const height = isVertical ? 1920 : 1080;

      let command = ffmpeg();

      command
        .input(imagePath)
        .loop(duration)
        .inputFPS(30)
        .videoCodec('libx264')
        .size(`${width}x${height}`)
        .aspect(isVertical ? '9:16' : '16:9')
        .duration(duration)
        .outputFPS(30);

      if (autoColor) {
        command = command.videoFilters([
          'eq=contrast=1.1:saturation=1.1',
          'unsharp=5:5:1.0'
        ]);
      }

      if (addTransition) {
        command = command.videoFilters([
          `fade=t=in:st=0:d=0.5`,
          `fade=t=out:st=${duration - 0.5}:d=0.5`
        ]);
      }

      if (this.config.audios && this.config.audios.length > 0) {
        const audioIndex = Math.floor(Math.random() * this.config.audios.length);
        command = command.input(this.config.audios[audioIndex])
                         .audioCodec('aac')
                         .audioBitrate('192k')
                         .duration(duration);
      } else {
        command = command.noAudio();
      }

      if (addSubtitle) {
        const subtitleText = text.replace(/'/g, "\\'");
        const fontSize = isVertical ? 60 : 40;
        command = command.videoFilters([
          `drawtext=text='${subtitleText}':x=(w-text_w)/2:y=h-200:fontsize=${fontSize}:fontcolor=white:shadowcolor=black:shadowx=2:shadowy=2`
        ]);
      }

      command
        .on('start', () => {
          this.log(`开始渲染: ${path.basename(imagePath)}`);
        })
        .on('progress', (progress) => {
          if (progress.percent) {
            const percent = Math.round(progress.percent);
          }
        })
        .on('error', (err) => {
          reject(err);
        })
        .on('end', () => {
          resolve();
        })
        .save(outputFilePath);
    });
  }
}

module.exports = VideoRenderer;