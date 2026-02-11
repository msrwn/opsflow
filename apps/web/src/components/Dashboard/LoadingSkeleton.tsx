export default function LoadingSkeleton() {
  return (
    <>
      {[...Array(5)].map((_, i) => (
        <tr key={i} className="border-b border-gray-200 animate-pulse">
          <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-3/4"></div></td>
          <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-1/2"></div></td>
          <td className="px-6 py-4"><div className="h-6 bg-gray-200 rounded-full w-16"></div></td>
          <td className="px-6 py-4"><div className="h-6 bg-gray-200 rounded-full w-20"></div></td>
          <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
          <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-32"></div></td>
          <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-16"></div></td>
        </tr>
      ))}
    </>
  );
}
