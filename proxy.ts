import {NextRequest,NextResponse} from "next/server";
export function proxy(req:NextRequest){
 if(req.nextUrl.pathname!=="/api/studio")return NextResponse.json({error:"Legacy API disabled"},{status:403});
 return NextResponse.next();
}
export const config={matcher:"/api/:path*"};
