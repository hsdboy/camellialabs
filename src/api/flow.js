import request from './request.js'
import { objectKeyToCamel } from '../utils/objectFun';

export const searchProduct = (data) => request.post('/client/labs/product/search', data);
export const getquestionnaire = (data) => request.get('/client/labs/plan/questionnaire', data);
export const matchRoutine = (data) => request.get('/client/labs/plan/match/routine', data);
export const uploadFace = (data) => request.post('/client/labs/plan/analyze', data);
export const commitProfile = (data) => request.post('/client/labs/plan/edit/profile', data);
export const getUserQuesInfo = (data) => request.get('/client/labs/plan/profile/info', data);
export const addToMySkincare = (data) => request.post('/client/labs/product/addToMySkincare', data);
export const productDiagnosisInUse = (data) => request.post('/client/labs/product/diagnose', data);
export const getMySkincare = (data) => request.post('/client/labs/product/getMySkincare', data);
export const updateMySkincare = (data) => request.post('/client/labs/product/updateMySkincare', data);
export const getReplacementProducts = (data) => request.post('/client/labs/product/getReplacementProducts', data);
export const alternativeProducts = (data) => request.post('/client/labs/product/productsReplace', data);
export const deleteMySkincare = (data) => request.post('/client/labs/product/productDelete', data);
export const getProductPrice = (data) => request.post('/client/labs/product/getPurchaseLink', data);
export const uploadProductImage = (data) => request.post('/client/labs/product/photo', data);
