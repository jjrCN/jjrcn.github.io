// Google Scholar, fLcVZKkAAAAJ, 31 December 2026. Keep one publication per work.
// Fields: title, authors, year, venue, topic, Scholar key, citations, paper URL, resources, bibliographic details.
const jj="Jinrang Jia", trio=jj+", Zhenjia Li, Yifeng Shi";
const arxiv=id=>"https://arxiv.org/abs/"+id, doi=id=>"https://doi.org/"+id, github=id=>"https://github.com/"+id;
const scholar="https://scholar.google.com/citations?user=fLcVZKkAAAAJ&hl=zh-CN";
const record=id=>scholar+"&view_op=view_citation&citation_for_view=fLcVZKkAAAAJ:"+id;
const projects=[
 ["PanoWorld 2.0","PanoWorld-2.0","cover.jpg","film-v13.mp4","Reconstruct, edit and regenerate entire homes from a single set of panoramas.","从一组全景观测出发，重建、编辑并生成多套完整的三维住宅。"],
 ["PanoWorld","PanoWorld-project-home","panoworld.jpg","assets/videos/panoworld-research-overview.mp4","Generate a 360° home tour from a floor plan, a style reference and camera poses.","从户型图、风格参考和相机位姿生成全屋 360° 全景漫游。"],
 ["YOGO","yogo-project-home","yogo.jpg","assets/vedio/scene0_web.mp4","Reconstruct densely photographed scenes with a fixed budget of 3D Gaussians.","在给定的三维高斯数量预算下，重建超密集采集的场景。"]
].map(([name,slug,image,path,en,zh])=>{const url="https://jjrcn.github.io/"+slug+"/";return {name,url,image,video:url+path,en,zh}});
const supplement="8k81kl-MbHgC";
// Profile counters and calendar-year bars are independent values on Google Scholar.
// Local fallback if the static snapshot file cannot be loaded.
const citationHistory=typeof scholarSnapshot !== "undefined" ? scholarSnapshot : {
 asOf:'2026-12-31', total:460, h:9, i10:9,
 years:[[2019,2],[2020,4],[2021,7],[2022,8],[2023,24],[2024,65],[2025,121],[2026,218]]
};
// Stable year sort preserves venue / preprint chronology within each year.
const papers=[
["PanoWorld 2.0: Closing the Loop for Whole-House Reconstruction and Generation","Jinrang Jia, Yifeng Shi, Zhenjia Li, Mingwei Xing, Xinliang Wang",2026,"arXiv","3d","MXK_kJrjxJIC",0,arxiv("2612.26339"),{Project:projects[0].url,GitHub:github("jjrCN/PanoWorld-2.0")}],
["Panova 1.0: A Foundation Model for Panoramic Image Generation","Xinliang Wang, Yifeng Shi, Mingwei Xing, Weiwei Tan, Zhenjia Li, Jinrang Jia",2026,"arXiv","3d","3fE2CSJIrl8C",0,arxiv("2612.26631"),{Project:"https://fyting.github.io/Panova-1.0/",GitHub:github("fyting/Panova")}],
["PanoWorld: A Generative Spatial World Model for Consistent Whole-House Panorama Synthesis","Jinrang Jia, Zhenjia Li, Yijiang Hu, Yifeng Shi",2026,"SIGGRAPH Asia","3d","5nxA0vEk-isC",12,doi("10.1145/3829340.3842364"),{arXiv:arxiv("2605.17916"),Project:projects[1].url,Code:github("jjrCN/PanoWorld"),Dataset:"https://huggingface.co/datasets/JiaJinrang/PanoWorld",Demo:"https://huggingface.co/spaces/JiaJinrang/PanoWorld-LRM",Tour:"https://huggingface.co/spaces/JiaJinrang/PanoWorld-VR-Tour"},{pages:"1--11",doi:"10.1145/3829340.3842364"}],
["World-R0: A Unified Representation for World Modeling","Yifeng Shi, Mingwei Xing, Xinliang Wang, Jinrang Jia, Zhenjia Li",2026,"arXiv","3d","UebtZRa9Y70C",0,arxiv("2611.37003"),{Project:"https://xmw666.github.io/world-r0-pages/",GitHub:github("xmw666/World-R0"),Model:"https://huggingface.co/koun123/World-R0/tree/main"}],
["Pano2World: End-to-End 3D Generation via Unified Multi-View Sequences","Zhenjia Li, Jinrang Jia, Yifeng Shi",2026,"arXiv","3d","Se3iqnhoufwC",8,arxiv("2607.00832")],
["You Only Gaussian Once: Controllable 3D Gaussian Splatting for Ultra-Densely Sampled Scenes",trio,2026,"arXiv","3d","LkGwnXOMwfcC",6,arxiv("2604.21400"),{Project:projects[2].url,Code:github("jjrCN/YOGO")}],
["CRUISE: Cooperative Reconstruction and Editing in V2X Scenarios Using Gaussian Splatting","Haoran Xu, Saining Zhang, Peishuo Li, Baijun Ye, Xiaoxue Chen, Huan-ang Gao, Jv Zheng, Xiaowei Song, Ziqiao Peng, Run Miao, Jinrang Jia, Yifeng Shi, Guangqi Yi, Hang Zhao, Hao Tang, Hongyang Li, Kaicheng Yu, Hao Zhao",2025,"IROS","3d driving","_FxGoFyzp5QC",23,arxiv("2507.18473"),{Code:github("SainingZhang/CRUISE")},{pages:"12518--12525"}],
["RopeBEV: A Multi-Camera Roadside Perception Network in Bird’s-Eye-View","Jinrang Jia, Guangqi Yi, Yifeng Shi",2024,"arXiv","driving","WF5omc3nYNoC",14,arxiv("2409.11706")],
["MonoLSS: Learnable Sample Selection for Monocular 3D Detection","Zhenjia Li, Jinrang Jia, Yifeng Shi",2024,"3DV","driving","YsMSGLbcyi4C",70,arxiv("2312.14474"),{Code:github("Traffic-X/MonoLSS")},{pages:"1125--1135"}],
["MonoUNI: A Unified Vehicle and Infrastructure-side Monocular 3D Object Detection Network with Sufficient Depth Clues",trio,2023,"NeurIPS","driving","W7OEmFMy1HYC",110,"https://openreview.net/forum?id=v2oGdhbKxi",{Code:github("jjrCN/MonoUNI"),Supplement:"https://proceedings.neurips.cc/paper_files/paper/2023/file/2703a0e3c2b33506295a77762338cf24-Supplemental-Conference.pdf"},{pages:"11703--11715",volume:"36"}],
["DUSA: Decoupled Unsupervised Sim2Real Adaptation for Vehicle-to-Everything Collaborative Perception","Xianghao Kong, Wentao Jiang, Jinrang Jia, Yifeng Shi, Runsheng Xu, Si Liu",2023,"ACM MM","driving","Tyk-4Ss8FVUC",36,arxiv("2310.08117"),{},{pages:"1943--1954"}],
["TransIFF: An Instance-Level Feature Fusion Framework for Vehicle-Infrastructure Cooperative 3D Detection with Transformers","Ziming Chen, Yifeng Shi, Jinrang Jia",2023,"ICCV","driving","Y0pCki6q_DkC",97,"https://openaccess.thecvf.com/content/ICCV2023/papers/Chen_TransIFF_An_Instance-Level_Feature_Fusion_Framework_for_Vehicle-Infrastructure_Cooperative_3D_ICCV_2023_paper.pdf",{},{pages:"18159--18168"}],
["Competition for Roadside Camera Monocular 3D Object Detection","Jinrang Jia, Yifeng Shi, Yuli Qu, Rui Wang, Xing Xu, Hai Zhang",2023,"NSR","driving","d1gkVwhDpl0C",8,doi("10.1093/nsr/nwad121"),{},{journal:"National Science Review",volume:"10",number:"6",pages:"nwad121",doi:"10.1093/nsr/nwad121"}],
["DANet: Dimension Apart Network for Radar Object Detection","Bo Ju, Wei Yang, Jinrang Jia, Xiaoqing Ye, Qu Chen, Xiao Tan, Hao Sun, Yifeng Shi, Errui Ding",2021,"ICMR","driving","u5HHmVD_uO8C",31,doi("10.1145/3460426.3463656"),{},{pages:"533--539",doi:"10.1145/3460426.3463656"}],
["Hyperspectral Image Super-Resolution with Spectral–Spatial Network","Jinrang Jia, Luyan Ji, Yongchao Zhao, Xiurui Geng",2018,"IJRS","remote","u-x6o8ySG0sC",37,doi("10.1080/01431161.2018.1471546"),{},{journal:"International Journal of Remote Sensing",volume:"39",number:"22",pages:"7806--7829",doi:"10.1080/01431161.2018.1471546"}]
].map(([title,authors,year,venue,topic,id,cites,url,links={},fields={}])=>({title,authors,year,venue,topic,id,cites:citationHistory.papers?.[id] ?? cites,url,links,fields}));
const patents=[
["Method and apparatus for jointly calibrating external parameters of multiple cameras, device and medium","US 11,394,872",2022,"zYLM7Y9cAGgC"],
["Obstacle three-dimensional position acquisition method and apparatus for roadside computing device","US App. 17/210,220",2022,"9yKSN-GCB0IC"],
["Detecting obstacle","US App. 17/560,246",2022,"2osOgNQ5qMEC"],
["Method and apparatus for stabilizing image, roadside device and cloud control platform","US App. 17/505,770",2022,"UeHWp8X0CEIC"],
["Method for acquiring three-dimensional perception information based on external parameters of roadside camera, and roadside device","US App. 17/498,638",2022,"qjMakFHDy7sC"],
["Method and apparatus for jointly calibrating external parameters of multiple cameras, device and medium","US App. 16/896,294",2021,"hqOjcs7Dif8C"],
["Method and apparatus for detecting obstacle","US App. 17/117,422",2021,"IjCSPb-OGe4C"]
];

// Add dated updates here. The text between brackets is the link to the announcement.
const news = [
 ['2026-12-16','[PanoWorld 2.0] closes the loop between panoramic scene understanding, 3D reconstruction, editing, and generation. From a single set of panoramas, it reconstructs an entire home. Edits to the layout and furnishings guide the generation of new panoramas, which are then reconstructed into distinct, editable 3D homes.','[PanoWorld 2.0] 打通了全景理解、三维重建、编辑与生成的完整闭环。它从一组全景图重建整套住宅，再根据户型布局和家具陈设的调整生成新的全景图。通过再次重建，一套住宅就能衍生出多套可编辑、可渲染的三维资产。',projects[0].url],
 ['2026-12-16','[Panova 1.0] is a foundation model for native 8K panorama generation. It incorporates spherical geometry priors while preserving the creative range of general-purpose image generators. At 4K, the distilled 8-step model runs 10.8× faster than its 50-step teacher.','[Panova 1.0] 是一款支持原生 8K 生成的全景基础模型。我们引入球面几何先验，同时尽可能保留通用图像模型的创造力。在 4K 全景生成测试中，蒸馏后的 8 步模型相比 50 步教师模型实现了 10.8 倍推理加速。','https://fyting.github.io/Panova-1.0/'],
 ['2026-12-16','[MAGICode] turns a textured 3D mesh into a Blender Python script that recreates its geometry and materials.','[MAGICode] 将带纹理的三维网格转为 Blender Python 脚本，重建物体的几何形状与材质。','https://zhenjiaa.github.io/MAGICode/'],
 ['2026-12-03','[PanoWorld] was featured in the Technical Papers program at SIGGRAPH Asia 2026.','[PanoWorld] 在 SIGGRAPH Asia 2026 技术论文环节亮相。','https://sa2026.conference-schedule.org/presenter/?uid=195814'],
 ['2026-11-27','[World-R0] explores a shared representation for video, action, and 3D generation.','[World-R0] 探索面向视频、动作与三维生成的统一表征。','https://xmw666.github.io/world-r0-pages/'],
 ['2026-08-04','The [PanoWorld training and inference code] is now available.','[PanoWorld 训练与推理代码]已开源。',github('jjrCN/PanoWorld')],
 ['2026-07-20','[PanoWorld] was accepted as a Conference Paper at SIGGRAPH Asia 2026.','[PanoWorld] 被 SIGGRAPH Asia 2026 录用为会议论文。',projects[1].url],
 ['2026-07-01','Our [Pano2World] preprint introduces an approach to 3D generation from a single panorama.','[Pano2World] 预印本发布，介绍如何从单张全景图生成三维场景。',arxiv('2607.00832')],
 ['2026-05-25','We released [PanoWorld-LRM] inference code, checkpoints, and evaluation data.','我们公开了 [PanoWorld-LRM] 推理代码、模型权重和评测数据。',github('jjrCN/PanoWorld')],
 ['2026-04-23','Our [YOGO] preprint studies Gaussian splatting with a fixed resource budget.','[YOGO] 预印本发布，探索固定资源预算下的三维高斯重建。',projects[2].url]
].sort(([a],[b])=>b.localeCompare(a));

// Short, bilingual reading notes, keyed by Scholar ID. The paper link is the source.
const notes={
 MXK_kJrjxJIC:['We reconstruct an editable home from a few panoramas, change the layout or furnishings, and reconstruct each generated alternative as a separate 3D asset.','从少量全景图重建可编辑的住宅，调整布局或家具，再把各个生成方案分别重建为独立的三维资产。'],
 '3fE2CSJIrl8C':['Panova adapts an image generator to the geometry of a sphere so that fine details and the seam of a 360° image can be handled together.','Panova 将球面几何引入图像生成模型，兼顾全景图两端的接缝连续性与局部细节。'],
 '5nxA0vEk-isC':['A floor plan provides geometry and a reference image sets the style. As each panorama is generated, a 3D Gaussian cache stores spatial information for later views.','户型图提供几何约束，参考图给出风格。模型逐点生成全景图，并通过三维高斯缓存为后续视角保留空间信息。'],
 UebtZRa9Y70C:['Can one representation support video, action, and 3D scene generation? World-R0 learns from image and video teachers while its encoder sees only current and past frames.','同一套表征能否支持视频、动作和三维场景生成？World-R0 从图像与视频教师模型中学习，编码时只使用当前帧和历史帧。'],
 Se3iqnhoufwC:['Pano2World turns a single indoor panorama into a 3D Gaussian scene that can be viewed from new camera positions.','Pano2World 从一张室内全景图生成三维高斯场景，让观察者可以移动到新的位置查看场景。'],
 LkGwnXOMwfcC:['YOGO allocates a fixed budget of 3D Gaussians across a scene and handles appearance differences between densely sampled views from multiple sensors.','YOGO 在固定预算下分配三维高斯，处理多传感器密集采集带来的外观差异。'],
 _FxGoFyzp5QC:['CRUISE reconstructs traffic scenes from vehicle and roadside sensors, then edits the scene to create new training examples for cooperative perception.','CRUISE 利用车端和路侧传感器重建交通场景，通过编辑场景为协同感知提供新训练样本。'],
 YsMSGLbcyi4C:['MonoLSS learns which examples to use when training a monocular detector to estimate 3D object properties.','MonoLSS 让单目检测器在训练时学习如何挑选适合估计物体三维属性的样本。'],
 WF5omc3nYNoC:['RopeBEV combines multiple roadside camera views in a bird’s-eye representation that accommodates different camera counts and orientations.','RopeBEV 将多台路侧相机的观测融合到鸟瞰空间中，适应不同的相机数量和安装朝向。'],
 W7OEmFMy1HYC:['A normalized depth target accounts for camera pitch and focal length, allowing one monocular 3D detector to work with both vehicle and roadside cameras.','通过归一化深度目标处理相机俯仰角和焦距差异，让同一套单目三维检测器适用于车端和路侧相机。'],
 Y0pCki6q_DkC:['TransIFF uses a transformer to exchange features of individual objects between vehicles and roadside infrastructure for cooperative 3D detection.','TransIFF 通过 Transformer 在车端与路侧交换目标实例特征，用于协同三维检测。'],
 'Tyk-4Ss8FVUC':['DUSA addresses the gap between simulated and real traffic data while accounting for differences between vehicle and roadside sensors.','DUSA 在缩小仿真交通数据与真实数据差距的同时，考虑车端和路侧传感器之间的差异。'],
 d1gkVwhDpl0C:['This article reports on a benchmark competition for estimating object locations and dimensions in 3D from a single roadside camera.','本文介绍路侧单目三维目标检测竞赛，聚焦如何从单台路侧相机估计目标的三维位置与尺寸。'],
 u5HHmVD_uO8C:['DANet studies how to detect road users in radar data by processing different dimensions of the radar signal separately.','DANet 分别处理雷达信号的不同维度，研究如何在雷达数据中检测道路参与者。'],
 'u-x6o8ySG0sC':['We combine spatial detail with information across spectral bands to increase the resolution of hyperspectral images.','将图像的空间细节与不同光谱波段之间的信息结合起来，提高高光谱图像的空间分辨率。']
};

// Local extracts from the linked papers, keyed by their Scholar IDs.
// Filename stem, figure number, English and Chinese descriptions, optional detail preview.
const figures={
 W7OEmFMy1HYC:['monouni',1,'Camera geometry across vehicle and roadside views','车载与路侧相机的成像几何'],
 Y0pCki6q_DkC:['transiff',2,'Vehicle and infrastructure branches of the TransIFF pipeline','TransIFF 车端与路侧的特征融合流程'],
 YsMSGLbcyi4C:["monolss",2,"MonoLSS framework for monocular 3D detection with learnable sample selection","MonoLSS 单目三维检测框架与可学习的样本选择机制"],
 'u-x6o8ySG0sC':['ijrs',1,'Hyperspectral reconstruction compared with bicubic interpolation','高光谱图像重建与双三次插值对比'],
 'Tyk-4Ss8FVUC':["dusa",2,"DUSA framework for adapting LiDAR features across cooperating agents","DUSA 多智能体激光雷达特征域适应框架"],
 u5HHmVD_uO8C:["danet",2,"DANet architecture for radar object detection","DANet 雷达目标检测网络架构"],
 _FxGoFyzp5QC:["cruise",2,"CRUISE workflow for cooperative reconstruction, scene editing and generation","CRUISE 协同重建、场景编辑与生成流程"],
 WF5omc3nYNoC:["ropebev",1,"RopeBEV pipeline from roadside cameras to bird’s-eye features and predictions","RopeBEV 从路侧多相机图像到鸟瞰特征与预测的流程"],
 '5nxA0vEk-isC':['panoworld',1,'Whole-house panorama synthesis from a floor plan and a style reference','从户型图和风格参考生成全屋全景漫游'],
 Se3iqnhoufwC:['pano2world',1,'Pipelines for reconstructing a 3D scene from one panorama','单张全景图生成三维场景的流程对比'],
 d1gkVwhDpl0C:['nsr',1,'Two-stream architecture for roadside monocular 3D detection','路侧单目三维目标检测的双流网络'],
 LkGwnXOMwfcC:["yogo",1,"3DGS and YOGO reconstructions and dense indoor captures from Immersion","3DGS 与 YOGO 重建对比及 Immersion 室内密集采集示例"],
 MXK_kJrjxJIC:['panoworld2',1,'The reconstruction, editing and generation loop in PanoWorld 2.0','PanoWorld 2.0 的重建、编辑与生成闭环'],
 '3fE2CSJIrl8C':['panova',1,'Panova training, panoramic generation and editing examples','Panova 的训练、全景生成与编辑示例'],
 UebtZRa9Y70C:['worldr0',1,'A shared representation for video, action and 3D generation','视频、动作与三维生成的共享表征']
};
