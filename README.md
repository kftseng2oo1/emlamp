<img src="icons/icon-192.png" width="96" alt="避難檯燈 icon">

# 避難檯燈 emlamp

依美國專利 US 9,982,880 B2「Table lamp with emergency escape function」發展的展示機設計。

> **這是展示品，不可用於逃生。** 布面罩不能過濾一氧化碳。發生火災時請立即離開並撥打 119。設計尚未打樣、實測或取得認證。

![檯燈外觀](images/views.png)

## 線上操作

`index.html` 是可以直接操作的網頁，開啟 GitHub Pages 後在手機或電腦都能用：

- **試用：** 開關電燈、模擬飯店火警與斷線，依 ①②③ 取用
- **示範：** 臥床避難的動作示意，可暫停和分段觀看
- **製作方式：** 採購清單、列印檔與 28 個 3D 組裝步驟
- **防火小遊戲：** 火場逃生選擇、找出家裡的危險、正確順序、對還是錯。題目依消防署與地方政府宣導整理

## 內容

| 位置 | 內容 |
| --- | --- |
| [docs/status.md](docs/status.md) | 已決定與待確認的事項 |
| [docs/circuit.md](docs/circuit.md)・[PDF](docs/circuit.pdf) | 電路設計與零件規格 |
| [docs/verification-form.pdf](docs/verification-form.pdf) | 可列印的驗證記錄表（A4，4 頁） |
| [model/emlamp.step](model/emlamp.step) | 3D 模型，可用一般 CAD 軟體開啟 |
| [model/source](model/source) | 3D 模型原始檔（Claude 3D Builds 格式） |
| [model/print](model/print) | 3D 列印檔（3MF，5 盤）與鋼製底板（STEP） |
| [src](src) | 網頁 3D 功能的原始碼 |
| [icons](icons) | icon 的 SVG 與各種 PNG 尺寸 |

修改 `src` 後，在該資料夾執行 `npm install` 和 `npm run build`，會更新 `assets/app.js`。3D 畫面使用 [three.js](https://threejs.org)（MIT 授權）。
