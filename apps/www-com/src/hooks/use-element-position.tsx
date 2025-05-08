import { useEffect, useRef, useState } from "react";

// 自定义Hook: useElementPosition
function useElementPosition() {
  const [position, setPosition] = useState({
    bottom: 0,
    height: 0,
    left: 0,
    right: 0,
    top: 0,
    width: 0,
    x: 0,
    y: 0,
  });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 当ref的当前元素改变时，更新位置状态
    const updatePosition = () => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        setPosition({
          bottom: rect.bottom,
          height: rect.height,
          left: rect.left,
          right: rect.right,
          top: rect.top,
          width: rect.width,
          x: rect.x,
          y: rect.y,
        });
      }
    };

    // 监听窗口大小变化和滚动事件来更新位置
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition);

    // 初始位置更新
    updatePosition();

    // 清理事件监听器
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition);
    };
  }, []); // 空依赖数组意味着这个effect只在组件挂载时运行一次

  return {
    ref,
    position,
  };
}

export default useElementPosition;
