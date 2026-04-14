//把components中的所有组件都进行全局话注册
//通插件的方法
import ImageView from './ImageView/index.vue'
import Sku from './XtxSku/index.vue'


export const componentPlugin = {
    install (app){
        //app.component('组件的名字'，组件的配置对象)
        app.component('XtxImageView',ImageView)
        app.component('XtxSku',Sku)
    }
}