interface HeaderCardProps {
    title: string;
    route: string;
}

export default function HeaderCard({ title, route }: HeaderCardProps) {
    return (
        <a href={route} className="hover-3d w-full cursor-pointer">

            {/* content */}
            <div className="card w-full bg-black text-white ">
                <div className="card-body">
                    <div className="flex justify-between mb-10">
                        <div className="font-bold">{title}</div>
                        <div className="text-5xl opacity-10">❁</div>
                    </div>
                    <div className="flex justify-between">
                        <div>
                            <div className="text-xs opacity-20">CARD HOLDER</div>
                            <div>VICTOR VON D.</div>
                        </div>
                        <div>
                            <div className="text-xs opacity-20">EXPIRES</div>
                            <div>29/08</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 8 empty divs needed for the 3D effect */}
            <div></div>
            <div></div>
            <div></div>
            <div></div>
            <div></div>
            <div></div>
            <div></div>
            <div></div>
        </a>
    );
}