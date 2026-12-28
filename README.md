# test-demo

一个可在浏览器中运行的用户管理静态页面。

## 功能

- 查看用户列表
- 按姓名或邮箱搜索
- 按部门筛选
- 按姓名、部门、邮箱排序
- 新增和删除用户
- 使用浏览器 localStorage 保存数据
- 支持桌面端和移动端

## 本地运行

在仓库目录中启动任意静态服务器，例如：

```bash
python3 -m http.server 8000
```

然后访问 `http://localhost:8000`。

## GitHub Pages

将代码合并到 `main` 分支后，在仓库的 **Settings > Pages** 中选择：

- Source：Deploy from a branch
- Branch：`main`
- Folder：`/ (root)`
