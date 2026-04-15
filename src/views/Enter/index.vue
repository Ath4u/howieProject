<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import bg1 from '@/assets//backgroundImage/photo-1461749280684-dccba630e2f6.jpg'
import bg2 from '@/assets//backgroundImage/photo-1498050108023-c5249f4df085.jpg'
import bg3 from '@/assets//backgroundImage/photo-1511512578047-dfb367046420.jpg'
import bg4 from '@/assets//backgroundImage/photo-1518770660439-4636190af475.jpg'
import bg5 from '@/assets//backgroundImage/photo-1525547719571-a2d4ac8945e2.jpg'
import bg6 from '@/assets//backgroundImage/photo-1542831371-29b0f74f9713.jpg'
import bg7 from '@/assets//backgroundImage/photo-1550745165-9bc0b252726f.jpg'
import bg8 from '@/assets//backgroundImage/photo-1558981420-c532902e58b4.jpg'

const router = useRouter()
const goToHomePage = () => {
    router.push('/layout')
}

// --- 名字切换逻辑 ---
const names = ['HOWIE', '一名求职者']
const nameIndex = ref(0)
const currentName = computed(() => names[nameIndex.value])
let nameInterval = null

onMounted(() => {
    nameInterval = setInterval(() => {
        nameIndex.value = (nameIndex.value + 1) % names.length
    }, 2500)
})

onUnmounted(() => {
    if (nameInterval) clearInterval(nameInterval)
})

// --- 照片墙配置 ---

const photoList = ref([
    bg1,
    bg2,
    bg3,
    bg4,
    bg5,
    bg6,
    bg7,
    bg8,
])

// 因为要把画布放大到 160% 的屏幕尺寸，我们需要复制数组确保照片足够铺满网格
const repeatedPhotoList = computed(() => {
    const list = []
    // 循环拼接 6 次，确保生成 40~50 张图片的数组铺满巨大画布
    for (let i = 0; i < 6; i++) {
        list.push(...photoList.value)
    }
    return list
})

// --- 动画与交互逻辑 ---
const cardRef = ref(null)
const rotateX = ref(0)
const rotateY = ref(0)

// 背景滑动的比例 [-1, 1]
const bgMovePercentX = ref(0)
const bgMovePercentY = ref(0)
const isHovered = ref(false)

const MAX_DEGREE = 6    // 卡片倾斜角度微调

const handleMouseMove = (e) => {
    isHovered.value = true

    const mouseX = e.clientX
    const mouseY = e.clientY
    const screenCenterX = window.innerWidth / 2
    const screenCenterY = window.innerHeight / 2

    // 【核心修改】：计算鼠标偏离中心的百分比 (-1 到 1)
    // 鼠标在最左侧时比例为 -1，最右侧时为 1，上下同理。
    bgMovePercentX.value = (mouseX - screenCenterX) / screenCenterX
    bgMovePercentY.value = (mouseY - screenCenterY) / screenCenterY

    // 计算卡片的3D倾斜（保持原有卡片微动）
    if (!cardRef.value) return
    const rect = cardRef.value.getBoundingClientRect()
    const cardMouseX = mouseX - rect.left
    const cardMouseY = mouseY - rect.top
    const cardCenterX = rect.width / 2
    const cardCenterY = rect.height / 2

    rotateX.value = ((cardMouseY - cardCenterY) / cardCenterY) * -MAX_DEGREE
    rotateY.value = ((cardMouseX - cardCenterX) / cardCenterX) * MAX_DEGREE
}

const handleMouseLeave = () => {
    isHovered.value = false
    rotateX.value = 0
    rotateY.value = 0
    // 鼠标移出时，背景回归正中央
    bgMovePercentX.value = 0
    bgMovePercentY.value = 0
}

// 卡片动态样式
const cardStyle = computed(() => {
    return {
        transform: `perspective(1000px) rotateX(${rotateX.value}deg) rotateY(${rotateY.value}deg) ${isHovered.value ? 'scale(1.02)' : 'scale(1)'}`,
        transition: isHovered.value ? 'transform 0.15s ease-out' : 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)',
        zIndex: 2
    }
})

// 背景动态样式：计算实际滑动距离
const bgStyle = computed(() => {
    return {
        // 百分比 * 30vw/30vh，意味着最大可以向各个方向移动 30% 的屏幕宽高
        // 正向相乘，实现：鼠标向左(-X)，画布也向左(-X)滑动；鼠标向下(+Y)，画布向下(+Y)滑动。
        transform: `translate3d(calc(${bgMovePercentX.value} * 30vw), calc(${bgMovePercentY.value} * 30vh), 0)`,
        // 给大背景使用更平滑、带有“沉重感”的缓动曲线，模拟翻滚滚轮的顺滑感
        transition: isHovered.value ? 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : 'transform 1s cubic-bezier(0.23, 1, 0.32, 1)'
    }
})
</script>


<template>
    <div class="home-container" @mousemove="handleMouseMove" @mouseleave="handleMouseLeave">

        <!-- 无限滚动大照片墙背景 -->
        <div class="bg-photo-wall" :style="bgStyle">
            <!-- 自动循环渲染足够多的照片铺满巨大的画布 -->
            <div v-for="(photo, index) in repeatedPhotoList" :key="index" class="photo-item"
                :style="{ backgroundImage: `url(${photo})` }"></div>
        </div>

        <!-- 3D 卡片容器 -->
        <div class="profile-card" ref="cardRef" @click="goToHomePage" :style="cardStyle">
            <div class="image-wrapper">
                <img class="avatar-3d" src="@/assets/avatar/avatar.jpg" alt="Profile Image" />
            </div>

            <div class="info-wrapper">
                <div class="name-container">
                    <Transition name="slide-up" mode="out-in">
                        <h1 class="name-title" :key="currentName">{{ currentName }}</h1>
                    </Transition>
                </div>

                <div class="divider"></div>

                <div class="details">
                    <p><span>在读大学:</span> 四川轻化工大学</p>
                    <p><span>所学专业:</span> 信息与计算科学</p>
                    <p><span>兴趣爱好:</span> 前端开发、摄影、电子游戏</p>
                    <p><span>个人简介:</span> 正在努力成为一名优秀的开发者。</p>
                </div>
            </div>
        </div>
    </div>
</template>



<style scoped>
.home-container {
    position: relative;
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    background: linear-gradient(135deg, #1f2326 0%, #303841 100%);
    /* 换了深色底色，让大照片更有质感 */
    font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', sans-serif;
    overflow: hidden;
}

/* --- 修改：超大号巨幅照片墙背景 --- */
.bg-photo-wall {
    position: absolute;
    /* 
       将画布撑大到 160vw x 160vh，
       初始位置往左/上 各偏移 30vw/30vh (-30vw ~ 130vw)。
       这样在滑动极限(+30vw 或 -30vw)时，依然能严丝合缝盖住 100vw 的屏幕，绝对不会露馅。
    */
    width: 160vw;
    height: 160vh;
    top: -30vh;
    left: -30vw;
    z-index: 0;

    /* 将照片的排版尺寸调大 */
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
    grid-auto-rows: 400px;
    /* 大照片，正方形 */
    gap: 25px;

    /* 弱化背景，不抢走中间卡片的视觉焦点 */
    opacity: 0.35;
    filter: blur(2px) grayscale(15%);
    pointer-events: none;
    will-change: transform;
}

.photo-item {
    width: 100%;
    height: 100%;
    background-size: cover;
    background-position: center;
    border-radius: 12px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
    /* 增加照片的立体感 */
}

/* 3D 卡片主体 */
.profile-card {
    width: 380px;
    background: rgba(255, 255, 255, 0.6);
    backdrop-filter: blur(30px);
    -webkit-backdrop-filter: blur(30px);
    border: 1px solid rgba(255, 255, 255, 0.7);
    border-radius: 24px;
    padding: 40px 30px;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
    transform-style: preserve-3d;
    display: flex;
    flex-direction: column;
    align-items: center;
    will-change: transform;
    cursor: pointer;
}

.profile-card:hover {
    box-shadow: 0 25px 60px rgba(0, 0, 0, 0.2), 0 0 25px rgba(255, 255, 255, 0.6);
}

.image-wrapper {
    transform: translateZ(35px);
    /* 让头像更凸出 */
    margin-bottom: 20px;
    filter: drop-shadow(0 10px 15px rgba(0, 0, 0, 0.15));
}

.avatar-3d {
    width: 140px;
    height: 140px;
    border-radius: 50%;
    object-fit: cover;
    border: 4px solid rgba(255, 255, 255, 0.9);
}

.info-wrapper {
    transform: translateZ(20px);
    width: 100%;
    text-align: center;
    color: #222;
}

.name-container {
    height: 40px;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 10px;
    overflow: hidden;
}

.name-title {
    font-size: 28px;
    font-weight: 800;
    margin: 0;
    color: #1a252f;
    letter-spacing: 2px;
}

.slide-up-enter-active,
.slide-up-leave-active {
    transition: all 0.4s ease;
}

.slide-up-enter-from {
    opacity: 0;
    transform: translateY(20px);
}

.slide-up-leave-to {
    opacity: 0;
    transform: translateY(-20px);
}

.divider {
    width: 150px;
    height: 2px;
    background: #2c3e50;
    border-radius: 2px;
    margin: 15px auto 25px auto;
}

.details {
    text-align: left;
    font-size: 14px;
    line-height: 1.8;
    color: #333;
    background: rgba(255, 255, 255, 0.55);
    padding: 15px 20px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.7);
}

.details p {
    margin: 8px 0;
}

.details span {
    font-weight: bold;
    color: #1a252f;
    margin-right: 5px;
}
</style>
