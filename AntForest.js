/**
 * AntForest for Loon 3.5.5
 * Version: 1.0.0
 * Timezone: UTC+8
 * Status: RPC adapter required
 */

const CONFIG = {
  collectSelf: true,
  collectFriends: true,
  collectRain: true,
  collectProtected: true,
  collectTasks: true,
  notification: true,
  startHour: 7,
  endHour: 9
};

const tasks = [
  ["collectSelf", "自己的能量"],
  ["collectFriends", "好友能量"],
  ["collectRain", "能量雨奖励"],
  ["collectProtected", "保护罩内可领取能量"],
  ["collectTasks", "任务奖励"]
];

function notify(title, message) {
  if (CONFIG.notification) {
    $notification.post(
      "蚂蚁森林",
      title,
      message
    );
  }
}

function getBeijingTime() {
  return new Date(
    Date.now() + 8 * 3600000
  );
}

function inTimeWindow() {
  const time = getBeijingTime();
  const hour = time.getUTCHours();
  return hour >= CONFIG.startHour &&
         hour < CONFIG.endHour;
}

// 待接入经过验证的支付宝接口
const adapter = {};

async function main() {
  if (!inTimeWindow()) {
    console.log("不在执行时间范围");
    return;
  }

  let results = [];

  for (const [key, name] of tasks) {
    if (!CONFIG[key]) continue;

    if (typeof adapter[key] !== "function") {
      results.push(`${name}：接口未配置`);
      continue;
    }

    try {
      const result = await adapter[key]();
      results.push(`${name}：${result}`);
    } catch (error) {
      results.push(`${name}：执行失败`);
      console.log(String(error));
    }
  }

  const message = results.join("\n");
  console.log(message);
  notify("执行结果", message);
}

main()
  .catch(error => {
    notify("运行异常", String(error));
  })
  .finally(() => $done());