"""Validate shipped WGSL with wgpu-native. CPU adapters count only as software testing."""
import json
import subprocess
import math
import array
import wgpu
from wgpu.utils.compute import compute_with_buffers

generator = """
import {kernel,buffer,reference} from "./course/residency/parallel.ts";
const sets=[];
for(const reduce of [false,true])for(const width of [32,64,128]){
 const code=kernel(reduce,width,reduce?"+":"2.0 * a[i] + 1.0",reduce?"2":"<");
 sets.push({code,width,expected:[...reference(reduce,width)]});
}
console.log(JSON.stringify({input:[...buffer()],sets}))
"""
fixtures = json.loads(subprocess.check_output(["node", "--input-type=module", "-e",generator]))
data = array.array("f",fixtures["input"])
from wgpu.utils import get_default_device
print(get_default_device().adapter.info)
for f in fixtures["sets"]:
    expected=f["expected"]
    groups=math.ceil(len(data)/f["width"])
    out=compute_with_buffers({0:data},{1:(len(expected),"f")},f["code"],n=groups)
    assert list(out[1])==expected
    print("PASS",f["width"],"lanes,",len(expected),"outputs")

