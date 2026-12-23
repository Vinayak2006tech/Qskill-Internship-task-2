export default function AmbientBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      <div className="absolute -top-32 -left-32 w-[36rem] h-[36rem] rounded-full bg-primary-container/10 blur-[120px]" />
      <div className="absolute top-1/3 -right-32 w-[32rem] h-[32rem] rounded-full bg-secondary-container/20 blur-[130px]" />
      <div className="absolute -bottom-40 left-1/3 w-[28rem] h-[28rem] rounded-full bg-primary-container/10 blur-[110px]" />
    </div>
  );
}
