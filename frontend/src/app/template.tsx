/**
 * Template được dựng lại ở mỗi lần chuyển trang nên hiệu ứng vào trang chạy lại mỗi lần điều hướng.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
