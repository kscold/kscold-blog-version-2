# [KSCOLD Blog](https://kscold.com)

개발자 **김승찬(kscold)**이 직접 만들고 운영하는 기술 블로그입니다. 글과 노트를 연결하고, 기록한 내용을 AI Agent에게 물어볼 수 있습니다.

## 만든 이유

예전에 제가 짠 코드인데도 몇 달 뒤에 다시 보면 **왜 이렇게 만들었는지** 기억이 안 날 때가 있습니다.
그때 찾아본 자료와 실패한 시도, 최종적으로 그 방법을 선택한 이유까지 한곳에 남기고 싶어 이 블로그를 만들었습니다.

- [Feed](https://kscold.com/feed)에는 작업 중에 발견한 링크나 짧은 생각을 바로 남깁니다.
- [Vault](https://kscold.com/vault)에서는 관련 노트를 위키 링크로 연결하고 그래프로 살펴봅니다.
- [Blog](https://kscold.com/blog)에는 문제를 처음 만난 순간부터 해결하기까지의 과정을 씁니다.

글 제목이 기억나지 않을 때는 **“가독에서 PC로 메시지를 읽으면 휴대폰 알림은 어떻게 지웠지?”**처럼 질문할 수 있습니다.
Agent는 관련 기록을 검색해 답하고, [가독 읽은 알림 지우기](https://kscold.com/blog/dev-story/gadoc-read-notification-clear) 같은 원문도 함께 보여줍니다.

## 기술 구성

| 영역                     | 주요 기술                                           | 역할                                                      |
| ------------------------ | --------------------------------------------------- | --------------------------------------------------------- |
| [웹](./apps/web)         | Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 | 글의 서버 렌더링, Markdown·Mermaid 표시, 노트 그래프 탐색 |
| [API](./apps/api)        | Spring Boot 4.2 · Java 25 · MongoDB                 | 콘텐츠 저장, 열람 권한 확인, 가상 스레드 기반 요청 처리   |
| [AI Agent](./apps/agent) | Python · LangGraph · Qdrant · OpenAI                | 키워드·벡터 검색, 답변 생성과 출처 연결                   |

API는 [열람 권한](./apps/api/src/main/java/com/kscold/blog/vault/agent/application/service/VaultAgentAccessScopeResolver.java)을 확인한 뒤 질문과 검색 범위를 **gRPC**로 Agent에 전달합니다.
Agent가 [관련 기록](./apps/agent/src/agent/tools/search.py)을 찾아 답변을 작성하면 API가 **SSE**로 답변을 실시간 전송합니다.

---

김승찬 · Colding · [라이선스](./LICENSE.md)
