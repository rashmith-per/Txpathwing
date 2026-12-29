/** The course catalogue anyone may read, straight from the admin's courses. */
import { useEffect, useState } from "react";
import { apiRequest } from "../apiClient.js";

export const formatPrice = (price) =>
  /^\d+$/.test(price || "") ? `\u20b9${Number(price).toLocaleString("en-IN")}` : price || "";

const toCourse = (course) => ({ ...course, price: formatPrice(course.price) });

/** `data` is null while loading; `error` holds a message if the request failed. */
export function useCatalog(path, map) {
  const [state, setState] = useState({ data: null, error: "" });

  useEffect(() => {
    let current = true;
    apiRequest(path)
      .then((data) => current && setState({ data: map(data), error: "" }))
      .catch((error) => current && setState({ data: null, error: error.message }));
    return () => {
      current = false;
    };
  }, [path, map]);

  return state;
}

const toList = (rows) => rows.map(toCourse);

export const usePublicCourses = () => useCatalog("/catalog/courses/", toList);
export const usePublicCourse = (id) => useCatalog(`/catalog/courses/${encodeURIComponent(id)}/`, toCourse);
