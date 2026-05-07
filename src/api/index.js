import request from './request.js'

export const register = (data) => request.get('/auth/foreign/email/code', data);
export const signUp = (data, options) => request.post('/auth/foreign/email/register', data, options);
export const signIn = (data, options) => request.post('/auth/foreign/email/login', data, options);
export const logout = (data) => request.post('/auth/logout', data);
export const googleLogin = (data, options, type) => request.get('/auth/binding/' + type, data, options);
export const getPlanGoals = (data) => request.get('/client/labs/plan/goals', data);
