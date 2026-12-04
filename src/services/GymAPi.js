import axios from "axios";

const BASE_URL = "http://localhost:3000";

// Members API
const MEMBERS_URL = `${BASE_URL}/members`;

export const getMembers = () => axios.get(MEMBERS_URL);

export const addMembers = (member) => axios.post(MEMBERS_URL, member);

export const updateMembers = (id, member) =>
  axios.put(`${MEMBERS_URL}/${id}`, member);

export const deleteMembers = (id) => axios.delete(`${MEMBERS_URL}/${id}`);

// Trainers API
const TRAINERS_URL = `${BASE_URL}/trainers`;

export const getTrainersAPI = () => axios.get(TRAINERS_URL);

export const addTrainerAPI = (trainerData) =>
  axios.post(TRAINERS_URL, trainerData);

export const editTrainerAPI = (id, trainerData) =>
  axios.put(`${TRAINERS_URL}/${id}`, trainerData);

export const deleteTrainerAPI = (id) => axios.delete(`${TRAINERS_URL}/${id}`);
//
