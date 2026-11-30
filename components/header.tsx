import Image from "next/image";

export default function MyHeader(props: { name: string; message: string }) {
    return (
        <header className="w-full max-w-[1240px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 pt-1 pb-3.5 sm:pt-2 sm:pb-5 text-left border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <Image
                    src="/LOGO.webp"
                    alt="Oil Supply & Delivery Management System Logo"
                    width={48}
                    height={48}
                    priority
                    className="w-10 h-10 sm:w-12 sm:h-12 object-contain rounded-lg shrink-0"
                />
                <div className="min-w-0">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                        <span className="inline-block w-2 h-2 rounded-full bg-[#16A34A] shrink-0" aria-hidden="true" />
                        <span className="text-[11px] sm:text-xs font-medium text-[#6B7487] truncate">
                            Petroleum logistics & custody transfer
                        </span>
                    </div>
                    <p className="text-sm sm:text-lg font-semibold text-[#0F2747] leading-snug truncate">
                        Oil Supply & Delivery Management System
                    </p>
                </div>
            </div>

            <div className="sm:text-right flex sm:block items-baseline justify-between gap-2 pt-1 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0]/70">
                <h1 className="text-base sm:text-2xl font-medium text-[#111827] leading-tight shrink-0">
                    {props.name}
                </h1>
                <p className="text-xs sm:text-sm text-[#4B5565] max-w-md sm:mt-1 truncate sm:whitespace-normal">
                    {props.message}
                </p>
            </div>
        </header>
    );
}
