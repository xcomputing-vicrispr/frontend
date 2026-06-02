import { createRouter, createWebHistory } from 'vue-router'
import Home from "../src/main/Home.vue";
import LookUp from "../src/main/LookUp.vue";
import ResultDetails from "../src/main/ResultDetails.vue";
import ErrorPage from "../src/main/ErrorPage.vue";
import Result from "../src/main/Result.vue";
import Help from "../src/main/Help.vue";
import Visualize from "../src/main/Visualize.vue";
import UploadNonModel from "../src/main/UploadNonModel.vue";
import GenomeTracker from "../src/main/GenomeTracker.vue";
import GenomeManagementLogged from "../src/main/GenomeManagementLogged.vue";
import GenomeWide from "../src/main/GenomeWide.vue";
import GWResult from "../src/main/GWResult.vue";



const routes = [
  { path: '/', component: Home },
  { path: '/visualize', component: Visualize },
  { path: '/lookUp', name: 'lookup', component: LookUp },
  { path: '/genome-tracking/:id_display?', name: 'genome-tracking', component: GenomeTracker, props: true },
  { path: '/help', component: Help },
  { path: '/results/:id', name: 'result', component: Result, props: true },
  { path: '/results/:id/details/:itemId', name: 'result_detail', component: ResultDetails, props: true },
  { path: '/upload_non_model', name: 'upload_non_model', component: UploadNonModel, props: true },
  { path: '/genome_management', name: 'genome_management', component: GenomeManagementLogged, props: true },
  { path: '/genome-wide', name: 'genome-wide', component: GenomeWide },
  { path: '/gw/result/:hashCode', name: 'gw-result', component: GWResult, props: true },
  {
    path: "/error",
    name: "error",
    component: ErrorPage,
    props: true
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})


export default router
