<template>
  <AppShell activeNav="myskin" @navigate="handleNavigate">
    <Loading v-if="stageInfoLoading || goalsLoading" />
    <div class="myskin" v-else>
      <h1 class="myskin__title">No visible changes to your skin yet.</h1>
      <p class="myskin__desc">Tolerance builds in your skin after first 4 weeks. Texture starts around weeks 6–10.</p>

      <div class="myskin__grid">
        <div class="myskin__main">
          <Card class="myskin__assessment">
            <Eyebrow text="Skin assessment" />
            <div v-for="bar in profileRows" :key="bar.label" class="myskin__bar">
              <div class="myskin__bar-header">
                <span>{{ bar.label }}</span>
                <span>{{ bar.value }}</span>
              </div>
              <div class="myskin__bar-track">
                <div class="myskin__bar-fill"
                  :style="{ width: bar.val + '%', background: bar.val < 33 ? '#3D6E70' : bar.val < 66 ? '#6E7E66' : '#7F4D39' }">
                </div>
              </div>
            </div>
            <div class="EditYourtypeBox">
              <button class="EditYourtype" @click="showNotchoose = true">Edit your skin type ›</button>
            </div>
          </Card>

          <Eyebrow text="Your goals" />
          <div class="myskin__goals">
            <Card v-for="g in goals" :key="g.label" class="myskin__goal" @click="handlegoalDetail(g)">
              <div class="myskin__goal-header">
                <span>{{ g.label }}</span>
                <Badge variant="default" :label="g.status" />
              </div>
              <div class="myskin__goal-bar">
                <div class="myskin__goal-fill" :style="{ width: g.prog + '%' }"></div>
              </div>
              <span class="myskin__goal-link">{{ g.prog }}% — View related ingredients
                →</span>
            </Card>
          </div>
        </div>

        <div class="myskin__sidebar">
          <Card class="myskin__profile">
            <Eyebrow text="Current protocol" />
            <h3 class="myskin__protocol-title">{{ currentMilestone.name || 'Barrier Foundation' }}</h3>
            <div class="myskin__protocol-bar">
              <div class="myskin__protocol-fill" :style="{ width: protocolProgress + '%' }"></div>
            </div>
            <span class="myskin__protocol-day">{{ protocolDay }}</span>
            <Eyebrow text="Next milestone" style="margin-top: 12px" />
            <p>{{ currentMilestone.expectedResult }}</p>
          </Card>

          <Eyebrow text="Your skin profile" />
          <div class="myskin__profile-items">
            <Card v-for="(item, index) in profileItems.filter((i) => (showNotchoose || optionsFilter(i).length > 0))"
              :key="item.questionName" class="myskin__profile-item">
              <Eyebrow :text="item.questionName" />
              <div class="myskin__profile-tags">
                <span v-for="t in optionsFilter(item)" :key="t" class="myskin__tag"
                  :class="{ active: selected(item.questionCode, t.optionCode) }" @click="handleSelect(index, t)">{{
                    t.optionName
                  }}</span>
              </div>
            </Card>
            <button class="myskin__add" @click="showNotchoose = !showNotchoose">{{ showNotchoose ? '- Close' : '+ Add more about your skin' }}</button>
          </div>

          <button class="myskin__logout" @click="handleLogout">Logout</button>
        </div>
      </div>
    </div>
    <!-- 挂载组件 -->
    <LearnMoreModal :visible="showLearnMore" @close="showLearnMore = false" :goalDetail="goalDetail"
      :goalDetailLoading="goaldetailLoading" />
  </AppShell>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import AppShell from '@/components/AppShell.vue'
import Card from '@/components/Card.vue'
import Badge from '@/components/Badge.vue'
import Eyebrow from '@/components/Eyebrow.vue'
import { getStageInfo, getUserGoalsInfo } from '@/api/routine.js'
import { getquestionnaire, commitProfile, uploadFace } from '@/api/flow.js'
import { getGoalsinfo } from '@/api/routine.js'
import { logout } from '@/api/index.js'
import Loading from '@/components/Loading.vue'
import LearnMoreModal from './components/LearnMoreModal.vue';

const router = useRouter()
const store = useStore()

const userQuesInfo = computed(() => store.state.userInfo.userQuesInfo)
const userInfo = computed(() => store.state.userInfo.userInfo)

const showNotchoose = ref(false)
const loading = ref(false)
const goalsLoading = ref(false)
const stageInfoLoading = ref(false)

const goals = ref([])


// 问答
const profileItems = ref([])

const selected = (questionCode, optionCode) => {
  return userQuesInfo.value[questionCode] === optionCode
}

const optionsFilter = (item) => {
  return item.options.filter((opt) => showNotchoose.value || selected(item.questionCode, opt.optionCode))
}


const currentMilestone = computed(() => {
  const current = userStageInfo.value.find(stage => stage.isCurrentStage === true)
  if (current) {
    return {
      name: current.name,
      expectedResult: current.expectedResult || 'Fading dark spots starts around weeks 6–8.'
    }
  }
  return {}
})
const userStageInfo = ref([])

const protocolProgress = computed(() => {
  const current = userStageInfo.value.find(stage => stage.isCurrentStage === true)
  if (current) {
    return Math.round((current.recordDays / current.duration) * 100)
  }
  return 4
})

const protocolDay = computed(() => {
  const current = userStageInfo.value.find(stage => stage.isCurrentStage === true)
  return current ? `Day ${current.recordDays} of ${current.duration}` : 'Day 1 of 28'
})

const fetchStageInfo = async () => {
  stageInfoLoading.value = true
  try {
    const res = await getStageInfo({})
    if (res && res.length > 0) {
      userStageInfo.value = res
    }
  } catch (e) {
    console.error('Failed to fetch stage info:', e)
  } finally {
    stageInfoLoading.value = false
  }
}


const typesofValue = [
  { name: 'Early stage', color: '#923525' },
  { name: 'Needs work', color: '#923525' },
  { name: 'Moderate', color: '#C29A4D' },
  { name: 'Perfect', color: '#5C7444' },
]

const colorOfValue = (fillValue) => {
  if (fillValue < 30) {
    return typesofValue[0]
  } else if (fillValue < 60) {
    return typesofValue[1]
  } else if (fillValue < 80) {
    return typesofValue[2]
  } else {
    return typesofValue[3]
  }
}

const fetchUserGoalsInfo = async () => {
  goalsLoading.value = true
  try {
    const res = await getUserGoalsInfo({})
    if (res && res.length > 0) {
      goals.value = res.map(g => ({
        id: g.id,
        label: g.name,
        status: colorOfValue(g.score).name || 'Tracking',
        prog: g.score || 0
      }))
    }
  } catch (e) {
    console.error('Failed to fetch user goals:', e)
  } finally {
    goalsLoading.value = false
  }
}

const handleLogout = async () => {
  try {
    await logout()
    store.commit('userInfo/clearUserInfo')
    router.push('/login')
  } catch (e) {
    store.commit('userInfo/clearUserInfo')
    router.push('/login')
  }
}

const handleNavigate = (page) => {
  if (page === 'logout') {
    handleLogout()
    return
  }
  router.push('/' + page)
}


const afterUploadFace = async (base64Image) => {
  // 这里可以调用API接口，传递base64Image
  // 例如：api.uploadFacePhoto({ image: base64Image })
  try {
    const res = await uploadFace({ imageBase64: base64Image })
    store.commit('userInfo/updateUserQuesInfo', { skinInfo: JSON.stringify(res.result) });
    fetchUserGoalsInfo();
  } catch (error) {
    console.error('uploadFace error:', error);
  } finally {
    loading.value = false
  }
}


const chooseFacePhoto = () => {
  // 创建文件输入元素
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.style.display = 'none';

  fileInput.onchange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    loading.value = true;

    try {
      // 使用 FileReader 读取文件
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64Image = e.target.result;
        afterUploadFace(base64Image);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error reading file:', error);
      loading.value = false;
    }

    // 清理
    document.body.removeChild(fileInput);
  };

  document.body.appendChild(fileInput);
  fileInput.click();
};


const showLearnMore = ref(false);
const goalDetail = ref({});
const goaldetailLoading = ref(false);
const handlegoalDetail = async (goal) => {
  showLearnMore.value = true
  goaldetailLoading.value = true
  try {
    const res = await getGoalsinfo({
      goalId: goal.id
    })
    goalDetail.value = res;
  } catch (error) {
  } finally {
    goaldetailLoading.value = false
  }

}




// 问答
const quesLoaidng = ref(false)
const fetchQuestion = async () => {
  quesLoaidng.value = true
  try {
    const res = await getquestionnaire({
      questionType: 'my_skin_question'
    });
    quesLoaidng.value = false
    profileItems.value = res
  } catch (e) {
  }
};


const handleSelect = async (index, option) => {

  const params = { [profileItems.value[index].questionCode]: option.optionCode }
  store.commit('userInfo/updateUserQuesInfo', params);
  try {
    const res = await commitProfile({
      ...userQuesInfo.value,
      ...params
    });
  } catch (error) {
  }
}



// part 1





// 2. 状态映射字典 (你需要根据你们的 API 文档进行调整)  
const getSeverityText = (val) => {
  if (val < 20) {
    return 'Low';
  } else if (val < 70) {
    return 'Medium';
  } else if (val < 100) {
    return 'High';
  } else {
    return 'Unknown';
  }
}

const getBarrierText = (val) => {
  if (val < 20) {
    return 'Comfortable'; // 完好（健康屏障）
  } else if (val < 30) {
    return 'Slightly_dry'; // 轻微受损
  } else if (val < 70) {
    return 'Tight'; // 中度受损
  } else if (val < 100) {
    return 'Varies'; // 严重受损
  } else {
    return 'Unknown';
  }
};

const getSkinTypeText = (val) => {
  const map = {
    0: 'Oily',
    1: 'Dry',
    2: 'Combination',
    3: 'Normal' // 对应你要求的值  
  }
  return map[val] || 'Unknown'
}



const profileRows = computed(() => {
  const typeValues = getSkinAnalysis(
    userQuesInfo.value.washing_feel,
    userQuesInfo.value.midday_oil_show,
    userQuesInfo.value.apply_product_feel
  )
  const rawData = JSON.parse(userQuesInfo.value.skinInfo)
  return [
    { label: 'SKIN TYPE', value: typeValues['SKIN TYPE'] || getSkinTypeText(rawData.skin_type.skin_type), val: typeValues['SKIN TYPEVALUE'] || rawData.skin_type.skin_type },
    { label: 'BARRIER', value: typeValues['BARRIER'] || getBarrierText(rawData.sensitivity.sensitivity_intensity), val: typeValues['BARRIERVALUE'] || rawData.sensitivity.sensitivity_intensity },
    { label: 'SENSITIVITY', value: typeValues['SENSITIVITY'] || getSeverityText(rawData.sensitivity?.sensitivity_area * 100), val: typeValues['SENSITIVITYVALUE'] || (rawData.sensitivity?.sensitivity_area * 100) },
  ]
})


/**
 * 根据肤感数据分析皮肤状态
 * @param {number} washing_feel - 洗脸后的感觉 (1-4)
 * @param {number} midday_oil_show - 中午出油情况 (1-4)
 * @param {number} apply_product_feel - 涂抹产品后的感觉 (1-4)
 * @returns {Object} 包含 SKIN TYPE, BARRIER, SENSITIVITY 的分析结果
 */
function getSkinAnalysis(washing_feel, midday_oil_show, apply_product_feel) {
  const result = {};

  // 1. 判断 SKIN TYPE
  if (washing_feel == 2 || washing_feel == 3) {
    result['SKIN TYPE'] = 'dry';
    result['SKIN TYPEVALUE'] = 75;
  } else if (midday_oil_show == 3 || midday_oil_show == 4) {
    result['SKIN TYPE'] = 'oily';
    result['SKIN TYPEVALUE'] = 75;
  } else if (midday_oil_show == 2) {
    result['SKIN TYPE'] = 'combination';
    result['SKIN TYPEVALUE'] = 50;
  } else if (washing_feel || midday_oil_show) {
    result['SKIN TYPE'] = 'normal';
    result['SKIN TYPEVALUE'] = 25;
  } else {
    result['SKIN TYPE'] = '';
    result['SKIN TYPEVALUE'] = 0;
  }

  // 2. 判断 BARRIER
  const barrierMap = {
    1: 'comfortable',
    2: 'slightly_dry',
    3: 'tight',
    4: 'varies'
  };
  result['BARRIER'] = barrierMap[washing_feel] || '';
  result['BARRIERVALUE'] = washing_feel*25;
  // 3. 判断 SENSITIVITY
  if (apply_product_feel == 1 || apply_product_feel == 2) {
    result['SENSITIVITY'] = 'low';
    result['SENSITIVITYVALUE'] = 25;
  } else if (apply_product_feel == 3) {
    result['SENSITIVITY'] = 'medium';
    result['SENSITIVITYVALUE'] = 50;
  } else if (apply_product_feel == 4) {
    result['SENSITIVITY'] = 'high';
    result['SENSITIVITYVALUE'] = 75;
  } else {
    result['SENSITIVITY'] = '';
    result['SENSITIVITYVALUE'] = 0;
  }
  console.log(result);
  return result;
  // 输出: { "SKIN TYPE": "oily", "BARRIER": "comfortable", "SENSITIVITY": "medium" }
}



onMounted(() => {
  fetchStageInfo()
  fetchUserGoalsInfo()
  fetchQuestion()
})
</script>

<style lang="scss" scoped>
.myskin {
  padding: 40px 48px;

  &__main {
    position: sticky;
    top: 40px;
  }

  &__title {
    font-family: 'Fraunces', serif;
    font-size: 36px;
    font-weight: 700;
    color: #2F2918;
    letter-spacing: -0.02em;
    margin-bottom: 8px;
  }

  &__desc {
    font-size: 14px;
    color: #7A7066;
    margin-bottom: 32px;
  }

  &__grid {
    display: grid;
    grid-template-columns: 1fr 340px;
    gap: 32px;
    align-items: start;
  }

  &__assessment {
    padding: 20px 24px;
    margin-bottom: 24px;
  }

  &__bar {
    margin-bottom: 14px;
  }

  &__bar-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 5px;
    font-size: 12px;
    font-weight: 600;
    color: #7A7066;
  }

  &__bar-track {
    height: 6px;
    background: #E8E1D5;
    border-radius: 9999px;
  }

  &__bar-fill {
    height: 100%;
    border-radius: 9999px;
      transition: width 0.3s ease-in-out;
  }

  &__goals {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 28px;
  }

  &__goal {
    padding: 14px 20px;
  }

  &__goal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    font-size: 14px;
    font-weight: 600;
    color: #2F2918;
  }

  &__goal-bar {
    height: 4px;
    background: #E8E1D5;
    border-radius: 9999px;
    margin-bottom: 4px;
  }

  &__goal-fill {
    height: 100%;
    background: #6E7E66;
    border-radius: 9999px;
  }

  &__goal-link {
    font-size: 11px;
    color: #B8AFA2;
  }

  &__profile {
    padding: 20px 24px;
    margin-bottom: 16px;
  }

  &__protocol-title {
    font-family: 'Fraunces', serif;
    font-size: 18px;
    font-weight: 700;
    color: #2F2918;
    margin-bottom: 4px;
  }

  &__protocol-bar {
    height: 3px;
    background: #E8E1D5;
    border-radius: 9999px;
    margin-bottom: 6px;
  }

  &__protocol-fill {
    height: 100%;
    background: #6E7E66;
    border-radius: 9999px;
  }

  &__protocol-day {
    font-size: 12px;
    color: #B8AFA2;
    display: block;
    margin-bottom: 12px;
  }

  &__profile-items {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  &__profile-item {
    padding: 12px 16px;
  }

  &__profile-tags {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-top: 8px;

    .active {
      border: 1.5px solid #E8E1D5;
      background: transparent;
    }
  }

  &__tag {
    padding: 7px 16px;
    border-radius: 9999px;
    background: #fffbf7;
    border: 1.5px solid #E8E1D5;
    font-size: 13px;
    color: #2F2918;


  }

  &__add {
    background: none;
    border: none;
    font-size: 13px;
    color: #7F4D39;
    font-weight: 600;
    cursor: pointer;
    text-align: left;
    padding: 4px 0;
  }

  &__logout {
    background: none;
    border: none;
    font-size: 13px;
    color: #B8AFA2;
    font-weight: 600;
    cursor: pointer;
    text-align: left;
    padding: 4px 0;
    margin-top: 16px;

    &:hover {
      color: #7F4D39;
    }
  }
}

.EditYourtypeBox {
  display: flex;
  flex-direction: row-reverse;

  .EditYourtype {
    background: none;
    border-width: medium;
    border-style: none;
    border-color: currentcolor;
    border-image: initial;
    font-size: 12px;
    color: rgb(127, 77, 57);
    font-weight: 600;
    cursor: pointer;
  }
}
</style>
