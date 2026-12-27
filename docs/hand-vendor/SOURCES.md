# 本地双手识别依赖

本目录的第三方运行时与模型都按 [Apache License 2.0](./LICENSE) 分发。

* [MediaPipe Tasks Vision 0.10.21](https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.21) 来自 Google 的 [MediaPipe 项目](https://github.com/google-ai-edge/mediapipe/tree/v0.10.21)。从 npm 原始发布包原样复制 `vision_bundle.mjs` 和 `wasm/` 中两组 JavaScript 与 WASM。运行时会根据浏览器能力加载 SIMD 或兼容版。
* [Hand Landmarker Full FP16 v1](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) 是 Google 的官方原版双阶段检测模型。[模型卡](https://huggingface.co/litert-community/MediaPipe-HandLandmarker-Full) 提供 Apache 2.0 授权信息和校验值。文件为 7,819,105 字节，SHA-256 为 `fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1`。
* `detect.js` 是本项目的识别线程。采用[官方 Hand Landmarker Web API](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker)，在本地处理视频帧，每帧最多返回两组手部关键点。开启手势时，页面显示同一视频流的镜像预览，识别模型在本地运行。「开始录制」才会录下试玩内容，勾选「录下我的声音」时会单独请求麦克风。页面不上传画面、声音或关键点。

使用 localhost 或 HTTPS 打开网页。手势模式在用户选择开启摄像头后加载本目录。推荐使用新版 Safari 或 Chrome。支持时在独立线程运行，缺少独立线程、OffscreenCanvas 或视频帧传递能力时会尝试在页面内使用同一套本地模型。

* `model.mjs` 负责本机推理、镜像坐标和左右手标签。
* `motion.mjs` 在内存中比较低分辨率相邻画面，只输出局部移动区域的范围和中心，为摊掌快挥短暂丢点时补足轨迹。该信号不能加载压力或复原苹果。
