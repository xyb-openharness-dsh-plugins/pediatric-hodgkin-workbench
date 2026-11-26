/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（儿童霍奇金淋巴瘤 · 小童霍宝 PedHlPal · NCCN #64）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（pediatric-hodgkin-main）。
 * `API_PREFIX` 必须为包名 slug（pediatric-hodgkin-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'pediatric-hodgkin-main'
export const PACKAGE_NAME = '@xyb-community/pediatric-hodgkin-workbench'
export const API_PREFIX = 'pediatric-hodgkin'
export const HOME_DIR = 'pediatric-hodgkin'
export const DB_FILE = 'pediatric_hodgkin_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7864
