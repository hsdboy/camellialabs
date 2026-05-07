import request from "./request.js";

// 任务列表
export const getRoutine = (data) => request.post('/client/labs/plan/routine/info', data);
// 创建计划
export const createRoutineOfPlan = (data) => request.post('/client/labs/plan/create', data);
// 打卡
export const setCheckedTask = (data) => request.post('/client/labs/plan/record', data)
// 匹配产品
export const getplanDiagnosis = (data) => request.post('/client/labs/plan/diagnosis', data)
// 目标查产品
export const getGoalsinfo = (data) => request.post('/client/labs/plan/goals/info', data)
// 计划阶段信息
export const getStageInfo = (data) => request.get('/client/labs/plan/stage/info', data)
// 查询目标完成度
export const getUserGoalsInfo = (data) => request.get('/client/labs/plan/user/goals/detail', data)
