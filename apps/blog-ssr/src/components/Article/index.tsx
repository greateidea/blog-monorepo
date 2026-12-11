// import { getSafeDOM } from '../../utils'
import { lazy, useEffect } from "react";
import View from "../View";
import { useLocation } from "react-router-dom";
import { useNavigate } from "react-router";
import { useAppContext } from "../../context/appContext";
import { updateHeadMeta } from "../../utils";
import { saveWAccessInfo } from "../../remote/remoteTask";
// import SideBar from '../SideBar'
import Head from "../Head";
import ChatWidget from "../ChatWidget";
// import Tip from '../Tip'
import style from "./article.module.css";

// 站点根地址：canonical / og:url 必须是带尾斜杠的绝对地址，
// 与 Cloudflare Pages 目录路由最终停留的 URL 保持一致。
export const ARTICLE_ORIGIN = import.meta.env.DEV
  ? "http://localhost:5173"
  : "https://blog.cybernerve.cn";
export const articleAbsoluteUrl = (code: string) => `${ARTICLE_ORIGIN}/${code}/`;

// 把 pathname 归一成文章 code（去掉首尾斜杠），与路由/数据文件 key 对齐
export const toArticleCode = (pathname: string) => pathname.replace(/^\/+|\/+$/g, "");

// ADD:
export const sideBarData = [
  {
    code: "podman",
    des: "什么是podman？",
    metaDescription: "What is podman",
    dateStr: "MAY 9, 2025",
    ogDescription: "Podman is a container management tool",
    ogTitle: "What is podman",
    href: "/podman/",
    containerStyle: { maskImage: "linear-gradient(to bottom, black 96.9%, transparent 100%)" },
    headerDes: ["The sky was clear.", "&amp; the sun was shining.", "MAY 9, 2025"],
  },
  {
    code: "podman-start",
    des: "使用Podman命令创建和启动容器",
    dateStr: "October 30, 2025",
    ogDescription: "Start the Podman container with the command",
    metaDescription: "Start the Podman container with the command",
    ogTitle: "Start The Podman Container",
    href: "/podman-start/",
    containerStyle: { maskImage: "linear-gradient(to bottom, black 98.9%, transparent 100%)" },
    headerDes: [
      "The weather is getting cooler.",
      "&amp; The streets are still lively.",
      "October 30, 2025",
    ],
  },
  {
    code: "podman-persistence",
    des: "Podman的服务持久化",
    dateStr: "November 4, 2025",
    ogDescription: "Service persistence of podman",
    metaDescription: "Service persistence of podman",
    ogTitle: "Service persistence of podman",
    href: "/podman-persistence/",
    containerStyle: { maskImage: "linear-gradient(to bottom, black 98.6%, transparent 100%)" },
    headerDes: [
      "The heater is turned on.",
      "&amp; A kitten named Little/Old Bread.",
      "November 4, 2025",
    ],
  },
  {
    code: "vite-po",
    des: "Vite 文档官网优化分析",
    dateStr: "November 10, 2025",
    ogDescription: "Optimization analysis of Vite document official website",
    metaDescription: "Optimization analysis of Vite document official website",
    ogTitle: "Optimization analysis of Vite document official website",
    href: "/vite-po/",
    containerStyle: { maskImage: "linear-gradient(to bottom, black 99.1%, transparent 100%)" },
    headerDes: ["Suitable temperature.", "&amp; The food is delicious.", "November 10, 2025"],
  },
  {
    code: "dollar-state",
    des: "svelte的$state在React中的基础实现",
    dateStr: "November 14, 2025",
    ogDescription: "The Basic Implementation of $state of svelte in React",
    metaDescription: "The Basic Implementation of $state of svelte in React",
    ogTitle: "The Basic Implementation of $state of svelte in React",
    href: "/dollar-state/",
    containerStyle: { maskImage: "linear-gradient(to bottom, black 99.1%, transparent 100%)" },
    headerDes: ["Warm coffee.", "&amp; The cat flipping its belly.", "November 14, 2025"],
  },
  {
    code: "dollar-effect",
    des: "svelte的$effect在React中的基础实现",
    dateStr: "November 19, 2025",
    ogDescription: "The Basic Implementation of $effect of svelte in React",
    metaDescription: "The Basic Implementation of $effect of svelte in React",
    ogTitle: "The Basic Implementation of $effect of svelte in React",
    href: "/dollar-effect/",
    containerStyle: { maskImage: "linear-gradient(to bottom, black 99.1%, transparent 100%)" },
    headerDes: [
      "The setting sun shines golden light.",
      "&amp; The kitten is snoring.",
      "November 19, 2025",
    ],
  },
  {
    code: "dollar-derived",
    des: "svelte的$derived在React中的基础实现",
    dateStr: "November 20, 2025",
    ogDescription: "The Basic Implementation of $derived of svelte in React",
    metaDescription: "The Basic Implementation of $derived of svelte in React",
    ogTitle: "The Basic Implementation of $derived of svelte in React",
    href: "/dollar-derived/",
    containerStyle: { maskImage: "linear-gradient(to bottom, black 98.8%, transparent 100%)" },
    headerDes: [
      "People lie on the lawn in the sun.",
      "&amp; AI is getting smarter.",
      "November 19, 2025",
    ],
  },
  {
    code: "svelte-checkversion",
    des: "Svelte的版本检查更新机制",
    dateStr: "November 25, 2025",
    ogDescription: "Svelte's version checking and updating mechanism",
    metaDescription: "Svelte's version checking and updating mechanism",
    ogTitle: "Svelte's version checking and updating mechanism",
    href: "/svelte-checkversion/",
    containerStyle: { maskImage: "linear-gradient(to bottom, black 98.8%, transparent 100%)" },
    headerDes: [
      "The winter in the south is not so cold.",
      "&amp; Learning makes me feel warm.",
      "November 25, 2025",
    ],
  },
  {
    code: "svelte-base-render",
    des: "Svelte基础渲染流程",
    dateStr: "November 28, 2025",
    ogDescription: "Svelte basic rendering process",
    metaDescription: "Svelte basic rendering process",
    ogTitle: "Svelte basic rendering process",
    href: "/svelte-base-render/",
    containerStyle: { maskImage: "linear-gradient(to bottom, black 98.8%, transparent 100%)" },
    headerDes: [
      "The winter in the south is not so cold.",
      "&amp; Learning makes me feel warm.",
      "November 25, 2025",
    ],
  },
  {
    code: "svelte-code-effect",
    des: "SVELTE源码分析：如何创建一个effect",
    dateStr: "December 9, 2025",
    ogDescription: "SVELTE source code analysis: how to create an effect",
    metaDescription: "SVELTE source code analysis: how to create an effect",
    ogTitle: "SVELTE source code analysis: how to create an effect",
    href: "/svelte-code-effect/",
    containerStyle: { maskImage: "linear-gradient(to bottom, black 98.8%, transparent 100%)" },
    headerDes: [
      "The winter in the south is not so cold.",
      "&amp; Learning makes me feel warm.",
      "November 25, 2025",
    ],
  },
  {
    code: "svelte-code-array",
    des: "SVELTE源码分析：数组渲染及DIFF算法",
    dateStr: "December 12, 2025",
    ogDescription: "SVELTE source code analysis: array rendering and DIFF algorithm",
    metaDescription: "SVELTE source code analysis: array rendering and DIFF algorithm",
    ogTitle: "SVELTE source code analysis: array rendering and DIFF algorithm",
    href: "/svelte-code-array/",
    containerStyle: { maskImage: "linear-gradient(to bottom, black 99.5%, transparent 100%)" },
    headerDes: [
      "The winter in the south is not so cold.",
      "&amp; Learning makes me feel warm.",
      "November 25, 2025",
    ],
  },
  // { code: "podman-secret", des: '使用podman的secret', href: "/podman-secret" },
];

const Tip = lazy(() => import("../Tip"));
const Footer = lazy(() => import("../Footer"));
let shouldGetRemoteData = false;

const Article: React.FC<{ htmlString?: string }> = ({ htmlString }) => {
  // const safeHtmlString = !!htmlString ? getSafeDOM(htmlString) : ''
  const { articleInfos, dispatch } = useAppContext();
  const { pathname } = useLocation();
  const code = toArticleCode(pathname) || "podman";
  const html = htmlString || articleInfos?.[code]?.html;
  const navigate = useNavigate();
  const {
    des: title = "",
    containerStyle,
    headerDes,
  } = sideBarData.find((v) => v.code === code) || {};
  // const title = sideBarData.find(v => v.code === code)?.des || ''
  // mask-image: linear-gradient(to bottom, black 98.9%, transparent 100%);
  // const containerStyle = sideBarData.find(v => v.code === code)?.containerStyle || {}

  useEffect(() => {
    saveWAccessInfo(code);
  }, [code]);

  useEffect(() => {
    // console.log("[pathname]: ", pathname)
    // /podman-start/ 与 /podman-start 视为同一篇文章；根路径仍渲染 podman
    const active = toArticleCode(pathname);
    const currentSideBarData = sideBarData.find((v) => v.code === (active || "podman"));
    // canonical / og:url 必须等于浏览器最终停留的 URL（带尾斜杠的绝对地址）
    const canonicalUrl = active ? articleAbsoluteUrl(active) : `${ARTICLE_ORIGIN}/`;
    // 切换路由修改 head
    currentSideBarData &&
      updateHeadMeta({
        title: currentSideBarData?.des || "",
        canonical: canonicalUrl,
        ogDescription: currentSideBarData?.ogDescription || "",
        metaDescription: currentSideBarData?.metaDescription || "",
        ogTitle: currentSideBarData?.ogTitle || "",
        ogUrl: canonicalUrl,
      });
  }, [pathname]);

  useEffect(() => {
    // console.log("[appData]: ", articleInfos)
    // 这里是客户端的逻辑 客户端加载了js代码后会开始执行 这时客户端是没有html的
    if (!html && shouldGetRemoteData) {
      // 获取数据
      import(`../../dataFile/${code}/${code}-delta.ts`).then((r) => {
        // console.log(`dataFile${pathname}: `, r?.default)
        dispatch!({
          type: "setArticleInfos",
          payload: {
            code,
            html: r?.default.content,
          },
        });
      });
    } else {
      shouldGetRemoteData = true;
    }
  }, [html, code]);

  return (
    <div style={{ isolation: "isolate" }}>
      <div
        className={style["article_container"]}
        style={
          containerStyle || {
            maskImage: "linear-gradient(to bottom, black 98.9%, transparent 100%)",
          }
        }
      >
        <Tip title={title} key={`${title}`} />
        <div className={style.article}>
          <Head title={title} headerDes={headerDes} code={code} />
          {import.meta.env.DEV ? (
            <>
              <button
                style={{ marginTop: 16 }}
                onClick={(e) => {
                  e?.preventDefault(); // 阻止默认行为
                  e?.stopPropagation(); // 阻止冒泡
                  navigate(`/podman-start`, {
                    preventScrollReset: true,
                    viewTransition: true,
                  });
                  // history.replaceState({}, '', href); // 修正 URL 显示 .html
                }}
              >
                跳转 /podman-start
              </button>
              <button
                onClick={(e) => {
                  e?.preventDefault(); // 阻止默认行为
                  e?.stopPropagation(); // 阻止冒泡
                  navigate(`/`, {
                    preventScrollReset: true,
                    viewTransition: true,
                  });
                  // history.replaceState({}, '', href); // 修正 URL 显示 .html
                }}
              >
                跳转 /
              </button>
              <button
                onClick={(e) => {
                  e?.preventDefault(); // 阻止默认行为
                  e?.stopPropagation(); // 阻止冒泡
                  saveWAccessInfo(code);
                  // history.replaceState({}, '', href); // 修正 URL 显示 .html
                }}
              >
                记录访问
              </button>
              <button
                onClick={() => {
                  const currentTheme = document.documentElement.getAttribute("data-theme");
                  document.documentElement.setAttribute(
                    "data-theme",
                    currentTheme === "Dark" ? "Light" : "Dark"
                  );
                }}
              >
                切换主题
              </button>
            </>
          ) : null}
          {/* <SideBar data={sideBarData} active={pathname} onClick={({ code }) => {
                    // TODO: 1.拦截a标签跳转行为 2.切换路由 3.当前路由点击无效 4.修正 URL 显示 .html
                    if (code === pathname) return
                    navigate(`/${code}`, {
                        preventScrollReset: true,
                        viewTransition: true
                    })
                }}/> */}
          <main className={style.view_container}>
            <View html={html || ""} />
          </main>
          <div className={`${style.view_footer_mask} ${style.fix_bottom}`} />
        </div>
      </div>
      <ChatWidget blogKey={code} />
      <Footer />
    </div>
  );
};

export default Article;
