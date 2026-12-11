# macaujc-onlyno999 Cloudflare Pages 反代

源站：https://onlyno999.github.io/macaujc-onlyno999/
效果：访问 `xxx.pages.dev/` 直接显示源站内容，地址栏不跳转到 github.io。

## 部署（Dashboard 直接上传，最快）

1. Cloudflare Dashboard → Workers & Pages → Create → Pages → Upload assets
2. 项目名自定，把本文件夹整个拖进去上传，Deploy
3. 打开 `https://<项目名>.pages.dev/` 验证

## 部署（连 GitHub 自动部署）

1. 把本文件夹推到一个仓库
2. Pages → Create → Connect to Git → 选该仓库
3. Framework preset 选 None，Build command 留空，Build output directory 填 `public`
4. Deploy

## 结构

- `functions/[[path]].js`：全路径反代，根路径映射到源站 `/macaujc-onlyno999/`，HTML 内绝对路径改回站内，源站 301 也在内部跟随，不对外跳转
- `public/index.html`：占位文件，Pages 需要一个输出目录

## 更简单的替代（不用 Functions）

只用一个 `_redirects` 文件也可以，放在 `public/_redirects`：

```
/*  https://onlyno999.github.io/macaujc-onlyno999/:splat  200
```

200 表示代理、不跳转。但 HTML 里的绝对链接不会被改写，Functions 版更稳，推荐用 Functions 版。
