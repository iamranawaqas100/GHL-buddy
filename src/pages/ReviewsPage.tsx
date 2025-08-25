import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/templates/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/atoms/Icon";
import { Star, Search, Filter, Download, ExternalLink, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  platform: "Google" | "Yelp" | "Facebook" | "Internal";
  date: Date;
  status: "published" | "pending" | "flagged";
  responded: boolean;
}

const mockReviews: Review[] = [
  {
    id: "1",
    customerName: "John Smith",
    rating: 5,
    comment: "Excellent service! Very professional and timely. Would definitely recommend to others.",
    platform: "Google",
    date: new Date("2024-01-15"),
    status: "published",
    responded: true,
  },
  {
    id: "2",
    customerName: "Sarah Johnson",
    rating: 4,
    comment: "Good experience overall. Minor delays but quality was great.",
    platform: "Yelp",
    date: new Date("2024-01-12"),
    status: "published",
    responded: false,
  },
  {
    id: "3",
    customerName: "Mike Davis",
    rating: 3,
    comment: "Average service. Could improve communication.",
    platform: "Facebook",
    date: new Date("2024-01-10"),
    status: "flagged",
    responded: false,
  },
];

const ReviewsPage = () => {
  const [reviews, setReviews] = useState<Review[]>(mockReviews);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterPlatform, setFilterPlatform] = useState<string>("all");

  const filteredReviews = reviews.filter(review => {
    const matchesSearch = review.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         review.comment.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlatform = filterPlatform === "all" || review.platform.toLowerCase() === filterPlatform.toLowerCase();
    return matchesSearch && matchesPlatform;
  });

  const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  const totalReviews = reviews.length;
  const publishedReviews = reviews.filter(r => r.status === "published").length;
  const pendingReviews = reviews.filter(r => r.status === "pending").length;

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Icon
        key={i}
        icon={Star}
        size="xs"
        className={cn(
          i < rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
        )}
      />
    ));
  };

  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "google":
        return "bg-blue-500/10 text-blue-700";
      case "yelp":
        return "bg-red-500/10 text-red-700";
      case "facebook":
        return "bg-blue-600/10 text-blue-800";
      default:
        return "bg-gray-500/10 text-gray-700";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "published":
        return "bg-green-500/10 text-green-700";
      case "pending":
        return "bg-yellow-500/10 text-yellow-700";
      case "flagged":
        return "bg-red-500/10 text-red-700";
      default:
        return "bg-gray-500/10 text-gray-700";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Reviews</h1>
            <p className="text-muted-foreground mt-1">
              Monitor and manage customer reviews across all platforms
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Icon icon={Download} size="sm" className="mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm">
              <Icon icon={Filter} size="sm" className="mr-2" />
              Filters
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Reviews</p>
                <p className="text-2xl font-bold text-foreground">{totalReviews}</p>
              </div>
              <div className="h-8 w-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <Icon icon={Star} size="sm" className="text-primary" />
              </div>
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Average Rating</p>
                <div className="flex items-center space-x-1 mt-1">
                  <p className="text-2xl font-bold text-foreground">{averageRating.toFixed(1)}</p>
                  <div className="flex">{getRatingStars(Math.round(averageRating))}</div>
                </div>
              </div>
              <div className="h-8 w-8 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                <Icon icon={Star} size="sm" className="text-yellow-600" />
              </div>
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Published</p>
                <p className="text-2xl font-bold text-foreground">{publishedReviews}</p>
              </div>
              <div className="h-8 w-8 bg-green-500/10 rounded-lg flex items-center justify-center">
                <Icon icon={ExternalLink} size="sm" className="text-green-600" />
              </div>
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-foreground">{pendingReviews}</p>
              </div>
              <div className="h-8 w-8 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                <Icon icon={Calendar} size="sm" className="text-yellow-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="p-4">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Icon icon={Search} size="sm" className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search reviews..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <select 
              value={filterPlatform} 
              onChange={(e) => setFilterPlatform(e.target.value)}
              className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
            >
              <option value="all">All Platforms</option>
              <option value="google">Google</option>
              <option value="yelp">Yelp</option>
              <option value="facebook">Facebook</option>
            </select>
            <div className="text-sm text-muted-foreground">
              {filteredReviews.length} of {reviews.length} reviews
            </div>
          </div>
        </Card>

        {/* Reviews List */}
        <div className="space-y-4">
          {filteredReviews.map((review) => (
            <Card key={review.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <span className="text-primary font-semibold">
                      {review.customerName.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{review.customerName}</h3>
                    <div className="flex items-center space-x-2">
                      <div className="flex">{getRatingStars(review.rating)}</div>
                      <span className="text-sm text-muted-foreground">
                        {review.date.toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getPlatformColor(review.platform)}>
                    {review.platform}
                  </Badge>
                  <Badge className={getStatusColor(review.status)}>
                    {review.status}
                  </Badge>
                </div>
              </div>
              
              <p className="text-foreground mb-4">{review.comment}</p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {review.responded ? (
                    <Badge className="bg-blue-500/10 text-blue-700">Responded</Badge>
                  ) : (
                    <Badge variant="outline">No Response</Badge>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  {!review.responded && (
                    <Button size="sm" variant="outline">
                      Respond
                    </Button>
                  )}
                  <Button size="sm" variant="ghost">
                    <Icon icon={ExternalLink} size="sm" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredReviews.length === 0 && (
          <Card className="p-8">
            <div className="text-center text-muted-foreground">
              <Icon icon={Star} size="lg" className="mx-auto mb-4 opacity-50" />
              <p>No reviews match your current filters.</p>
            </div>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ReviewsPage;
