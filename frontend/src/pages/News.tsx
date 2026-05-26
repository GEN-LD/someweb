export default function News() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
        都市大动脉——超级立交的繁华交响
      </h1>

      <p className="text-gray-700 leading-relaxed mb-6 indent-8">
        这部视频以令人惊叹的逼真视角，全景展现了一座庞大且极其复杂的现代城市立交系统。巨大的混凝土桥墩如林般拔地而起，坚实地支撑起多层相互交织的高架桥面。这些道路在半空中勾勒出充满张力的几何曲线，宽阔的主干道与无数条盘旋的匝道、辅路错落有致地嵌合在一起。它们宛如一条条灰色的巨龙在空中缠绕交汇，不仅打破了平面的限制，更向天空延伸，展现出令人震撼的现代交通工程奇迹与极致的空间利用率。
      </p>

      <p className="text-gray-700 leading-relaxed mb-6 indent-8">
        都市的生命律动，在这个庞大而复杂的系统中，随着视角的转换，视频展现出了极强的真实世界质感。阳光自然地洒在柏油路面上，呈现出不同程度的磨损和漫反射光晕。画面中充满了真实的生活细节：边缘的金属防撞护栏、清晰分明的交通标线，以及极具辨识度的大型交通指示牌。光影的处理尤为出色，无论是车窗玻璃上反射的天空，还是车身金属漆面随着移动而流转的光泽，都让人感觉仿佛是在观看一段高清晰度的航拍纪录片。
      </p>

      <div className="mb-6 rounded-xl overflow-hidden shadow-lg">
        <video
          src="/video/car.mp4"
          controls
          className="w-full aspect-video object-cover"
          preload="metadata"
        >
          您的浏览器不支持视频播放。
        </video>
      </div>

      <p className="text-gray-700 leading-relaxed indent-8">
        中不仅有各种类型的车辆——从庞大的重型货车到轻巧的家用轿车，它们都在各自的车道上保持着高速而有序的行驶。视频精准地捕捉到了车辆交汇、并线以及在弯道上行驶时的自然动态。虽然系统庞杂，但通行却如精密仪器的齿轮般顺畅，深刻地传递出现代都市旺盛的生命力与快节奏的脉搏，构成了一部充满力量感的城市画卷。
      </p>
    </div>
  )
}
