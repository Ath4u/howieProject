import axios from 'axios'
import 'element-plus/theme-chalk/el-message.css'
import { ElMessage } from 'element-plus'
// 1. 创建定制化请求实例
const httpInstance = axios.create({
    baseURL: 'http://pcapi-xiaotuxian-front-devtest.itheima.net',
    timeout: 5000
})

// 2. 请求拦截器
httpInstance.interceptors.request.use(
    config => {
    return config
}, e => Promise.reject(e))

// 3. 响应拦截器
httpInstance.interceptors.response.use(
    res => res.data, 
    e => {
        //统一错误提示
        console.log("打印错误信息",e)
        ElMessage({type:'error',message:e.response.data.message})
    return Promise.reject(e)
})

// 导出工具，给其他文件用
export default httpInstance