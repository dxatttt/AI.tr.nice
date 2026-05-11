# AI视频生成工具

全自动文案/图片/音频→短视频批量渲染生成工具

## 功能特点

- 🎬 **批量生成**: 一次导入多条素材，一次性出片
- 📝 **自动配字幕**: 文案自动转为视频字幕
- ✨ **自动转场**: 平滑的淡入淡出效果
- 🎵 **自动BGM**: 支持导入背景音乐
- 🎨 **自动调色**: 智能优化画面色彩
- 📱 **多格式输出**: 支持横屏(16:9)和竖屏(9:16)

## 技术栈

- Electron - 桌面应用框架
- Node.js - 后端处理
- FFmpeg - 视频渲染引擎
- fluent-ffmpeg - FFmpeg Node.js封装

## 安装依赖

```bash
npm install
```

## 运行开发模式

```bash
npm start
```

## 打包发布

```bash
npm run build
```

## 使用说明

1. **导入素材**: 选择图片和音频文件
2. **输入文案**: 在文本框中输入视频文案，每行一个视频
3. **设置参数**: 选择输出格式、时长等
4. **开始生成**: 点击按钮批量生成视频

## 配置说明

配置文件位于 `config/default.json`:

- `defaultDuration`: 默认视频时长(秒)
- `defaultFormat`: 默认输出格式(vertical/horizontal)
- `autoSubtitle`: 是否自动添加字幕
- `autoTransition`: 是否添加转场效果
- `autoColor`: 是否自动调色
- `videoQuality`: 视频质量
- `audioBitrate`: 音频比特率

## 注意事项

1. 需要安装FFmpeg并配置环境变量
2. 首次运行可能需要下载FFmpeg
3. 建议使用高质量图片素材以获得最佳效果

## 许可证

MIT License