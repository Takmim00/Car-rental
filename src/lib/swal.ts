import Swal from "sweetalert2";

export const luxSwal = Swal.mixin({
  background: "#111114",
  color: "#F4EFE6",
  confirmButtonColor: "#C9A96E",
  cancelButtonColor: "#26262D",
  iconColor: "#C9A96E",
  customClass: {
    popup: "lux-swal",
  },
});
