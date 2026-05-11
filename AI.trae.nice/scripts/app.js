const { ipcRenderer } = require('electron');
const fs = require('fs');

let images = [];
let audios = [];
let outputPath = '';

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('select-images').addEventListener('click', selectImages);
  document.getElementById('select-audios').addEventListener('click', selectAudios);
  document.getElementById('select-output').addEventListener('click', selectOutput);
  document.getElementById('start-render').addEventListener('click', startRender);
});

async function selectImages() {
  const files = await ipcRenderer.invoke('select-files', {
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: '图片', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp'] }]
  });
  
  images = files;
  updatePreview('images-preview', images);
}

async function selectAudios() {
  const files = await ipcRenderer.invoke('select-files', {
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: '音频', extensions: ['mp3', 'wav', 'ogg', 'm4a'] }]
  });
  
  audios = files;
  updatePreview('audios-preview', audios);
}

async function selectOutput() {
  const path = await ipcRenderer.invoke('select-folder');
  if (path) {
    outputPath = path;
    document.getElementById('output-path').textContent = path;
  }
}

function updatePreview(elementId, files) {
  const preview = document.getElementById(elementId);
  if (files.length === 0) {
    preview.innerHTML = '<span style="color: #999;">未选择文件</span>';
  } else {
    preview.innerHTML = `<span style="color: #667eea;">已选择 ${files.length} 个文件</span>`;
    files.forEach((file, index) => {
      const fileName = file.split('\\').pop();
      preview.innerHTML += `<div style="margin-top: 5px; font-size: 0.8rem; color: #666;">${index + 1}. ${fileName}</div>`;
    });
  }
}

async function startRender() {
  if (images.length === 0) {
    alert('请先选择图片素材');
    return;
  }
  
  if (outputPath === '') {
    alert('请选择输出目录');
    return;
  }

  const config = {
    images: images,
    audios: audios,
    texts: document.getElementById('text-content').value.split('\n').filter(t => t.trim()),
    outputPath: outputPath,
    format: document.querySelector('input[name="format"]:checked').value,
    duration: parseInt(document.getElementById('duration').value),
    addSubtitle: document.getElementById('add-subtitle').checked,
    addTransition: document.getElementById('add-transition').checked,
    autoColor: document.getElementById('auto-color').checked
  };

  const progressBar = document.getElementById('progress-bar');
  const progressText = document.getElementById('progress-text');
  const logContent = document.getElementById('log-content');
  
  progressBar.style.width = '0%';
  progressBar.classList.add('active');
  progressText.textContent = '开始渲染...';
  logContent.innerHTML = '';

  try {
    const result = await ipcRenderer.invoke('render-videos', config);
    
    result.logs.forEach(log => {
      logContent.innerHTML += `<div>${log}</div>`;
      logContent.scrollTop = logContent.scrollHeight;
    });

    progressBar.classList.remove('active');
    progressBar.style.width = '100%';
    progressText.textContent = `✅ 生成完成！共 ${result.successCount} 个视频`;
    
    alert(`视频生成完成！共生成 ${result.successCount} 个视频，保存在：${outputPath}`);
  } catch (error) {
    progressText.textContent = '❌ 生成失败';
    logContent.innerHTML += `<div style="color: #ff4444;">错误: ${error.message}</div>`;
    alert('视频生成失败，请查看日志');
  }
}