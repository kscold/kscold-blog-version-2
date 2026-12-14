# [KSCOLD Blog](https://kscold.com)

개발자 **김승찬(kscold)**입니다. 개발하면서 배운 걸 기록하고, 같은 고민을 하는 사람들과 나누려고 이 블로그를 만들었습니다.

> 삽질의 경험을 나누는 것도 개발자 동료애 아니겠는가.
>
> [「공방」에서](https://kscold.com/blog/dev-story/workshop)

[NestJS로 서버를 만들기 시작했을 때](https://kscold.com/blog/dev-story/nestjs-server-development-journey), 옵시디언에 `Node.js`라는 이름으로 노트를 모았습니다.
이름만 Node.js였지, 열어 보면 자바스크립트에 SQL, HTML, CSS까지 다 섞여 있었습니다. 그중 몇 가지는 개발자 모임인 **개모임**에서 하나씩 꺼내 이야기했습니다.

그런 이야기를 모임 밖에서도 나누고 싶었습니다. 저도 막힐 때마다 다른 개발자들이 써 둔 글에서 힌트를 얻곤 합니다.

가령 아이폰에 딥링크를 붙일 때는 설정 파일을 고쳐도 몇 시간 동안 바뀐 게 없었습니다. 알고 보니 애플 서버에 이전 파일이 캐시돼 있더라고요. 이런 얘기까지 적어 두면 다음 사람은 저처럼 같은 설정을 몇 번씩 들여다보지 않아도 되니까요.

## 블로그 둘러보기

- [Blog](https://kscold.com/blog)에는 직접 서비스를 만들면서 겪은 일을 씁니다. 예를 들면 [가독에서 PC로 메시지를 읽었을 때 폰에 남은 알림을 지우는 방법](https://kscold.com/blog/dev-story/gadoc-read-notification-clear) 같은 이야기입니다.
- [Feed](https://kscold.com/feed)에는 작업 중에 발견한 링크와 짧은 생각을 남깁니다.
- [Vault](https://kscold.com/vault)에서는 옵시디언 노트를 읽고, 서로 연결된 개념을 그래프로 따라갈 수 있습니다.

## 기술 구성

| 영역                     | 주요 기술                                           | 역할                                                      |
| ------------------------ | --------------------------------------------------- | --------------------------------------------------------- |
| [웹](./apps/web)         | Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 | 글의 서버 렌더링, Markdown·Mermaid 표시, 노트 그래프 탐색 |
| [API](./apps/api)        | Spring Boot 4.2 · Java 25 · MongoDB                 | 콘텐츠 저장, 열람 권한 확인, 가상 스레드 기반 요청 처리   |
| [AI Agent](./apps/agent) | Python · LangGraph · Qdrant · OpenAI                | 키워드·벡터 검색, 답변 생성과 출처 연결                   |

블로그에서 **AI Agent**에게 질문하면 API는 [열람 권한](./apps/api/src/main/java/com/kscold/blog/vault/agent/application/service/VaultAgentAccessScopeResolver.java)을 확인한 뒤 질문과 검색 범위를 **gRPC**로 Agent에 전달합니다.
Agent는 [관련 글과 노트](./apps/agent/src/agent/tools/search.py)를 검색하고, 브라우저는 **SSE**로 답변과 출처를 받습니다.

---

김승찬 · Colding · [라이선스](./LICENSE.md)
